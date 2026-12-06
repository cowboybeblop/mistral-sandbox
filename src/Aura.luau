-- Aura : six auras persistantes en trois couches (petite = corps, moyenne = orbites, grande = sol et forme géante),
-- pilotées par UN curseur d'intensité s (0..1) : une aura grandit au lieu d'empiler des couches (auras.md §5).
--   s1 = couche 1 (corps)  s2 = couche 2 (orbites)  s3 = couche 3 (sceau, piliers, forme géante)
-- Une identité = une forme + un mouvement + un rythme (auras.md §3) ; la couleur vient après.
local Util = require(script.Parent.Util)
local Seal = require(script.Parent.Seal)
local N = Util.N
local C = Color3.fromRGB

local Aura = {}
Aura.ORDER = { "solaire", "eclipse", "foudre", "abysse", "sylve", "chronos" }

-- palette fermée (≈ 5 couleurs) : p corps, s secondaire, a accent (≈ 10 %), d encre sombre saturée, w cœur clair FIN
Aura.INFO = {
  solaire = { name = "SOLAIRE", idee = "Majesté verticale et lente : couronne de rayons, aréole, pulsation de cœur.",
    p = C(255, 176, 40), s = C(255, 104, 20), a = C(255, 236, 170), d = C(80, 20, 4), w = C(255, 248, 224) },
  eclipse = { name = "ÉCLIPSE", idee = "Convergence et tremblement : le vide aspire, l'halo se brise, le glitch saute.",
    p = C(176, 64, 255), s = C(236, 60, 200), a = C(245, 235, 255), d = C(10, 2, 26), w = C(240, 222, 255) },
  foudre = { name = "FOUDRE", idee = "Staccato électrique : éclairs courts, orbes rapides, colonnes qui frappent.",
    p = C(70, 220, 255), s = C(40, 110, 255), a = C(255, 255, 255), d = C(4, 16, 56), w = C(230, 252, 255) },
  abysse = { name = "ABYSSE", idee = "Fluidité et regard : rubans d'eau, ondes concentriques, un œil qui suit la caméra.",
    p = C(40, 210, 230), s = C(30, 100, 230), a = C(190, 255, 240), d = C(2, 26, 52), w = C(224, 255, 255) },
  sylve = { name = "SYLVE", idee = "Croissance et respiration : feuilles en hélice, lucioles, sceau-fleur.",
    p = C(80, 230, 120), s = C(180, 255, 90), a = C(255, 170, 205), d = C(4, 36, 16), w = C(236, 255, 226) },
  chronos = { name = "CHRONOS", idee = "Crans exacts : cadran géant, aiguille qui claque, engrenages contre-rotatifs.",
    p = C(220, 232, 255), s = C(255, 200, 90), a = C(120, 160, 255), d = C(10, 14, 40), w = C(255, 255, 255) },
}

------------------------------------------------------------------ kit
local Kit = {}
Kit.__index = Kit

local function newKit(rig, id)
  local k = setmetatable({}, Kit)
  k.rig = rig
  k.id = id
  k.pal = Aura.INFO[id]
  k.folder = N("Folder", { Name = "Aura_" .. rig.name }, Util.fxRoot())
  k.regs = {}
  k.ticks = {}
  k.s = 0
  k.target = 0
  k.sl = { 0, 0, 0 }
  k.sleeping = false
  k.cam = Vector3.new(0, 10, 30)
  k.timers = {}
  return k
end

function Kit:reg(layer, fn)
  self.regs[#self.regs + 1] = { layer = layer, fn = fn }
  fn(self.sl[layer])
end
function Kit:tick(fn) self.ticks[#self.ticks + 1] = fn end
function Kit:center() return self.rig:center() end
function Kit:ground() return self.rig.cf.Position end
function Kit:att(partName, pos) return Util.attachment(self.rig.parts[partName], pos) end
function Kit:applyLayers()
  for _, r in ipairs(self.regs) do r.fn(self.sl[r.layer]) end
end

function Kit:emit(layer, parent, props, rate)
  local e = Util.emitter(parent, props)
  e.Rate = 0
  e.Enabled = false
  self:reg(layer, function(sl) e.Rate = rate * sl e.Enabled = sl > 0.02 end)
  return e
end

function Kit:part(layer, props)
  local base = props.Transparency or 0
  local p = Util.part(props, self.folder)
  self:reg(layer, function(sl) p.Transparency = Util.fade(base, sl) end)
  return p
end

-- anneau plat (SurfaceGui) qui suit un point, fondu par couche
function Kit:ring(layer, diameter, color, thick, faces)
  local part = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = Vector3.new(diameter, 0.1, diameter) }, self.folder)
  local strokes = {}
  for _, face in ipairs(faces or { Enum.NormalId.Top, Enum.NormalId.Bottom }) do
    local sg, f, st = Util.ringGui(part, color, thick, face, 512)
    strokes[#strokes + 1] = st
  end
  self:reg(layer, function(sl) for _, st in ipairs(strokes) do st.Transparency = 1 - sl end end)
  return part
end

function Kit:seal(layer, spec)
  local s = Seal.build(spec, self.folder)
  self:reg(layer, function(sl) s.setFade(sl) end)
  return s
end

function Kit:light(layer, parent, color, brightness, range)
  local l = Util.light(parent, color, brightness, range)
  self:reg(layer, function(sl) l.Brightness = brightness * sl l.Enabled = sl > 0.02 end)
  return l
end

-- minuterie : appelle fn quand la période est écoulée (période aléatoire entre a et b)
function Kit:every(key, a, b, dt, fn)
  local t = (self.timers[key] or Util.rand(0, a)) - dt
  if t <= 0 then
    fn()
    t = Util.rand(a, b)
  end
  self.timers[key] = t
end

------------------------------------------------------------------ motifs
local function edge(kit, color, ot)
  local h = N("Highlight", { Adornee = kit.rig.model, FillTransparency = 1, OutlineColor = color, OutlineTransparency = ot, DepthMode = Enum.HighlightDepthMode.Occluded }, kit.folder)
  kit:reg(1, function(sl) h.OutlineTransparency = Util.fade(ot, sl) h.Enabled = sl > 0.02 end)
end

-- flammes empilées (encre sombre / corps / cœur) : la valeur avant la teinte
local function flames(kit, layer, o)
  for _, spot in ipairs(o.spots) do
    local a = kit:att(spot[1], spot[2] or Vector3.new(0, 0, 0))
    local function mk(color, size, life, rate, le, z)
      kit:emit(layer, a, {
        Texture = o.tex or Util.TEX.fire, Color = color, LightEmission = le, ZOffset = z,
        Size = Util.nsq({ { 0, size * 0.4 }, { 0.25, size }, { 1, 0 } }),
        Lifetime = NumberRange.new(life * 0.8, life), Speed = NumberRange.new(0.3, 1.4), SpreadAngle = Vector2.new(25, 25),
        Acceleration = Vector3.new(0, o.accel or 6, 0), Rotation = NumberRange.new(-180, 180), RotSpeed = NumberRange.new(-70, 70),
        Transparency = Util.nsq({ { 0, 1 }, { 0.12, 0.15 }, { 0.6, 0.5 }, { 1, 1 } }),
      }, rate)
    end
    mk(Util.csq2(o.ink, o.ink), o.size * 1.35, o.life * 1.1, o.rate * 0.7, 0, -1)
    mk(Util.csq({ { 0, o.head or o.body }, { 0.3, o.body }, { 1, o.tail or o.ink } }), o.size, o.life, o.rate, o.le or 0.6, 0)
    mk(Util.csq2(o.core, o.core), o.size * 0.5, o.life * 0.7, o.rate * 0.6, 1, 1)
  end
end

local function embers(kit, layer, color, rate, spread)
  for _, spot in ipairs({ { "UpperTorso", Vector3.new(0, 0, 0) }, { "LowerTorso", Vector3.new(0, 0, 0) }, { "Head", Vector3.new(0, 0, 0) } }) do
    local a = kit:att(spot[1], spot[2])
    kit:emit(layer, a, {
      Texture = Util.TEX.spark, Color = Util.csq2(color, color), Size = Util.nsq({ { 0, 0.35 }, { 0.5, 0.25 }, { 1, 0 } }),
      Lifetime = NumberRange.new(1.0, 2.0), Speed = NumberRange.new(1, 3), SpreadAngle = Vector2.new(spread or 180, spread or 180),
      Acceleration = Vector3.new(0, 3, 0), Drag = 1, Transparency = Util.nsq({ { 0, 0.1 }, { 0.8, 0.3 }, { 1, 1 } }),
    }, rate)
  end
end

local function crown(kit, layer, o)
  local rays = {}
  for i = 1, o.n do
    local long = (i % 2 == 1)
    local L = long and o.len or o.len * 0.6
    local p = kit:part(layer, { Size = Vector3.new(0.17, L, 0.17), Color = long and o.c1 or o.c2, Transparency = 0.05 })
    rays[i] = { part = p, len = L, ang = (i / o.n) * math.pi * 2 }
  end
  local ringp = kit:ring(layer, o.r * 2.2, o.c1, 10, nil)
  kit:tick(function(dt, t)
    local base = kit.rig.parts.Head.Position + Vector3.new(0, o.height, 0)
    for _, r in ipairs(rays) do
      local a = r.ang + t * o.speed
      local radial = Vector3.new(math.cos(a), 0, math.sin(a))
      local d = (radial * math.sin(o.tilt) + Vector3.new(0, math.cos(o.tilt), 0)).Unit
      local tangent = Vector3.new(-math.sin(a), 0, math.cos(a))
      r.part.CFrame = CFrame.fromMatrix(base + radial * o.r + d * (r.len / 2), tangent, d)
    end
    ringp.CFrame = CFrame.new(base + Vector3.new(0, 0.05, 0)) * CFrame.Angles(0, t * o.speed * 2, 0)
  end)
end

-- orbes / éclats / feuilles qui tournent autour du corps
local function orbit(kit, layer, o)
  local items = {}
  for i = 1, o.count do
    local p, extra
    if o.style == "shard" then
      p = kit:part(layer, { Size = Vector3.new(0.34, 1.4, 0.34), Color = o.ink, Material = Enum.Material.SmoothPlastic })
      extra = kit:part(layer, { Size = Vector3.new(0.44, 1.5, 0.12), Color = o.c1, Transparency = 0.1 })
    elseif o.style == "leaf" then
      p = kit:part(layer, { Size = Vector3.new(0.7, 0.07, 0.36), Color = o.c1, Material = Enum.Material.SmoothPlastic })
    elseif o.style == "tick" then
      p = kit:part(layer, { Size = Vector3.new(0.22, 0.9, 0.22), Color = o.c1 })
      extra = kit:part(layer, { Shape = Enum.PartType.Ball, Size = Vector3.new(0.6, 0.6, 0.6), Color = o.c2, Transparency = 0.2 })
    else
      p = kit:part(layer, { Shape = Enum.PartType.Ball, Size = Vector3.new(o.size, o.size, o.size), Color = o.c1, Transparency = 0.05, Material = o.mat or Enum.Material.Neon })
      extra = kit:part(layer, { Shape = Enum.PartType.Ball, Size = Vector3.new(o.size * 1.9, o.size * 1.9, o.size * 1.9), Color = o.c2, Transparency = 0.72 })
    end
    if o.trail then
      local a0 = Util.attachment(p, Vector3.new(0, o.size * 0.3, 0))
      local a1 = Util.attachment(p, Vector3.new(0, -o.size * 0.3, 0))
      local tr = N("Trail", { Attachment0 = a0, Attachment1 = a1, Lifetime = o.trail, Color = Util.csq2(o.c1, o.c2), Transparency = Util.nsq({ { 0, 0.15 }, { 1, 1 } }), WidthScale = Util.nsq({ { 0, 1 }, { 1, 0 } }), LightEmission = 1, Brightness = 2, FaceCamera = true }, p)
      kit:reg(layer, function(sl) tr.Enabled = sl > 0.05 end)
    end
    items[i] = { p = p, extra = extra, ph = (i / o.count) * math.pi * 2 + (o.phase or 0), k = i }
  end
  kit:tick(function(dt, t, sl)
    local c = kit:center()
    local tilt = CFrame.Angles(o.tiltX or 0, 0, o.tiltZ or 0)
    for _, it in ipairs(items) do
      local ang
      if o.step then
        local k = math.floor(t / o.step)
        local u = math.clamp(((t / o.step) - k) * 4, 0, 1)
        ang = it.ph + k * o.stepAngle + o.stepAngle * Util.outBack(u)
      else
        ang = it.ph + t * o.speed
      end
      local breathe = 1 + (o.breathe or 0) * math.sin(t * 3.1)
      local h = (o.height or 0) + (o.bob or 0) * math.sin(ang * 1.7 + it.ph)
      if o.rise then
        local u = ((t * o.rise + it.ph / (math.pi * 2) * o.span) % o.span) / o.span
        h = (u - 0.5) * o.span + (o.height or 0)
        local e = math.sin(math.pi * u)
        local tr = Util.fade(0.1 + (1 - e) * 0.9, sl[layer])
        it.p.Transparency = tr
        if it.extra then it.extra.Transparency = math.min(1, tr + 0.1) end
      end
      local off = tilt * Vector3.new(math.cos(ang) * o.radius * breathe, h, math.sin(ang) * o.radius * breathe)
      local pos = c + off
      local cf
      if o.style == "shard" or o.style == "leaf" then
        cf = CFrame.new(pos) * CFrame.Angles(t * 2 + it.ph, t * 1.3 + it.k, it.ph)
      elseif o.style == "tick" then
        cf = CFrame.lookAt(pos, c) * CFrame.Angles(math.pi / 2, 0, 0)
      else
        cf = CFrame.new(pos)
      end
      it.p.CFrame = cf
      if it.extra then it.extra.CFrame = cf end
    end
  end)
end

-- éclairs brefs autour du corps
local function bolts(kit, layer, o)
  kit:tick(function(dt, t, sl)
    if sl[layer] < 0.2 then return end
    kit:every("bolt" .. layer .. (o.key or ""), o.a, o.b, dt, function()
      for i = 1, o.count do
        local c = kit:center() + Vector3.new(Util.rand(-1.2, 1.2), Util.rand(-2.4, 2.4), Util.rand(-1.2, 1.2))
        local dir = Vector3.new(Util.rand(-1, 1), Util.rand(-0.6, 1), Util.rand(-1, 1)).Unit
        Util.bolt(c, c + dir * Util.rand(o.len * 0.6, o.len), 5, o.len * 0.18, o.thick, Util.chance(0.2) and o.c2 or o.c1, Util.rand(0.08, 0.16))
      end
    end)
  end)
end

local function converge(kit, layer, o)
  local host = Util.host(CFrame.new(0, 0, 0), o.radius * 2, kit.folder)
  kit:emit(layer, host, {
    Texture = o.tex or Util.TEX.spark, Color = Util.csq2(o.c1, o.c2), Shape = Enum.ParticleEmitterShape.Sphere, ShapeInOut = Enum.ParticleEmitterShapeInOut.Inward,
    ShapeStyle = Enum.ParticleEmitterShapeStyle.Surface, Speed = NumberRange.new(o.radius * 0.9, o.radius * 1.2), Lifetime = NumberRange.new(0.8, 1.1),
    Size = Util.nsq({ { 0, 0 }, { 0.2, o.size }, { 0.9, o.size * 0.5 }, { 1, 0 } }), Transparency = Util.nsq({ { 0, 1 }, { 0.2, 0.2 }, { 0.9, 0.3 }, { 1, 1 } }),
  }, o.rate)
  kit:tick(function() host.CFrame = CFrame.new(kit:center()) end)
end

-- sceau plat au sol (ou cadran vertical tourné vers la caméra)
local function seal(kit, layer, spec, o)
  o = o or {}
  local s = kit:seal(layer, spec)
  kit:tick(function(dt, t)
    local c = kit:center()
    local g = kit:ground()
    if spec.vertical then
      local dir = (c - kit.cam)
      if dir.Magnitude < 0.1 then dir = Vector3.new(0, 0, -1) end
      dir = dir.Unit
      local pos = c + dir * (o.behind or 2.5) + Vector3.new(0, o.up or 1.2, 0)
      s.part.CFrame = CFrame.lookAt(pos, kit.cam)
    else
      s.part.CFrame = CFrame.new(g.X, g.Y + (o.y or 0.08), g.Z)
    end
    s.update(t)
    if o.onTick then o.onTick(s, t, dt) end
  end)
  return s
end

local function risingRings(kit, layer, o)
  kit:tick(function(dt, t, sl)
    if sl[layer] < 0.3 then return end
    kit:every("rr" .. layer .. o.color.R, o.a, o.b, dt, function()
      local part = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = Vector3.new(o.d0, 0.1, o.d0) }, kit.folder)
      local sts = {}
      for _, f in ipairs({ Enum.NormalId.Top, Enum.NormalId.Bottom }) do
        local sg, fr, st = Util.ringGui(part, o.color, o.w or 10, f, 512)
        sts[#sts + 1] = st
      end
      local life = o.life or 1.2
      Util.over(life, function(a)
        local g = kit:ground()
        local d = Util.lerp(o.d0, o.d1, Util.outQuad(a))
        part.Size = Vector3.new(d, 0.1, d)
        part.CFrame = CFrame.new(g.X, g.Y + 0.2 + a * (o.h or 7), g.Z)
        for _, st in ipairs(sts) do st.Transparency = Util.fade(a * a, sl[layer]) end
      end, function() part:Destroy() end)
    end)
  end)
end

local function ripples(kit, layer, o)
  kit:tick(function(dt, t, sl)
    if sl[layer] < 0.3 then return end
    kit:every("rp" .. layer, o.a, o.b, dt, function()
      local g = kit:ground()
      Util.shockRing(CFrame.new(g.X, g.Y + 0.1, g.Z), o.d0, o.d1, o.life, o.color, o.w0, 1)
    end)
  end)
end

-- faisceaux qui s'effacent vers le haut (jamais de plaque opaque qui masque le personnage)
local function pillars(kit, layer, o)
  local list = {}
  for i = 1, o.n do
    local lo = Util.host(CFrame.new(0, 0, 0), 0.2, kit.folder)
    local hi = Util.host(CFrame.new(0, 0, 0), 0.2, kit.folder)
    local a0 = Util.attachment(lo)
    local a1 = Util.attachment(hi)
    local b = N("Beam", {
      Attachment0 = a0, Attachment1 = a1, Width0 = o.w, Width1 = o.w * 0.5, FaceCamera = true, Segments = 1, LightEmission = 1, LightInfluence = 0,
      Brightness = 2, Color = Util.csq2(o.c1, o.c2), Transparency = Util.nsq({ { 0, 0.15 }, { 0.5, 0.65 }, { 1, 1 } }),
    }, lo)
    kit:reg(layer, function(sl) b.Enabled = sl > 0.02 b.Width0 = o.w * sl b.Width1 = o.w * 0.5 * sl end)
    list[i] = { lo = lo, hi = hi, ang = (i / o.n) * math.pi * 2 + (o.phase or 0) }
  end
  kit:tick(function(dt, t)
    local g = kit:ground()
    for _, p in ipairs(list) do
      local a = p.ang + t * (o.spin or 0)
      local pos = g + Vector3.new(math.cos(a) * o.radius, 0, math.sin(a) * o.radius)
      p.lo.CFrame = CFrame.new(pos)
      p.hi.CFrame = CFrame.new(pos + Vector3.new(0, o.height, 0))
    end
  end)
end

local function groundGlow(kit, layer, color, size)
  local host = Util.host(CFrame.new(0, 0, 0), 0.2, kit.folder)
  kit:emit(layer, host, {
    Texture = Util.TEX.glow, Color = Util.csq2(color, color), Orientation = Enum.ParticleOrientation.VelocityPerpendicular, Speed = NumberRange.new(0.001, 0.001),
    Lifetime = NumberRange.new(1.6, 2.2), SpreadAngle = Vector2.new(0, 0), Size = Util.nsq({ { 0, size * 0.8 }, { 1, size } }), EmissionDirection = Enum.NormalId.Top,
    Transparency = Util.nsq({ { 0, 1 }, { 0.3, 0.55 }, { 0.7, 0.65 }, { 1, 1 } }), LightEmission = 1, Brightness = 2,
  }, 1.2)
  kit:tick(function() local g = kit:ground() host.CFrame = CFrame.new(g.X, g.Y + 0.12, g.Z) end)
end

-- rubans d'eau : Beams courbes entre le corps et un point qui orbite
local function ribbons(kit, layer, o)
  local list = {}
  for i = 1, o.n do
    local src = kit:att(o.src[(i - 1) % #o.src + 1], Vector3.new(0, 0, 0))
    local endp = Util.host(CFrame.new(0, 0, 0), 0.2, kit.folder)
    local a1 = Util.attachment(endp)
    local b = N("Beam", {
      Attachment0 = src, Attachment1 = a1, Width0 = o.w, Width1 = 0.05, FaceCamera = true, Segments = 24, CurveSize0 = o.curve, CurveSize1 = -o.curve,
      LightEmission = 1, LightInfluence = 0, Brightness = 2, Color = Util.csq2(o.c1, o.c2), Transparency = Util.nsq({ { 0, 0.15 }, { 1, 0.9 } }),
    }, endp)
    kit:reg(layer, function(sl) b.Enabled = sl > 0.02 b.Width0 = o.w * sl end)
    list[i] = { host = endp, ph = (i / o.n) * math.pi * 2 }
  end
  kit:tick(function(dt, t)
    local c = kit:center()
    for _, r in ipairs(list) do
      local a = r.ph + t * o.speed
      r.host.CFrame = CFrame.new(c + Vector3.new(math.cos(a) * o.radius, math.sin(a * 0.8 + r.ph) * 2.2 + 0.4, math.sin(a) * o.radius))
    end
  end)
end

local function glitch(kit, layer, o)
  kit:tick(function(dt, t, sl)
    if sl[layer] < 0.2 then return end
    kit:every("gl" .. layer, o.a, o.b, dt, function()
      local c = kit:center()
      for i = 1, 3 do
        local w = Util.rand(1.2, 3.2)
        local pos = c + Vector3.new(Util.rand(-1.6, 1.6), Util.rand(-2.6, 2.6), Util.rand(-1.2, 1.2))
        local bar = Util.part({ Size = Vector3.new(w, 0.12, 0.12), CFrame = CFrame.new(pos), Color = Util.chance(0.5) and o.c1 or o.c2 })
        Util.debris(bar, Util.rand(0.05, 0.12))
      end
    end)
  end)
end

------------------------------------------------------------------ recettes
local function sealSpec(D, colors, groups, extra)
  local s = { diameter = D, colors = colors, groups = groups, canvas = 1024, brightness = 3, tr = 0.12 }
  if extra then for k, v in pairs(extra) do s[k] = v end end
  return s
end

local R = {}
local SPOTS_BODY = { { "RightFoot" }, { "LeftFoot" }, { "LowerTorso" }, { "RightUpperArm" }, { "LeftUpperArm" }, { "UpperTorso", Vector3.new(0, 0.4, 0) } }

R.solaire = function(k)
  local p = k.pal
  edge(k, p.p, 0.3)
  flames(k, 1, { spots = SPOTS_BODY, ink = p.d, body = p.p, head = p.a, tail = p.s, core = p.w, size = 2.6, life = 1.3, rate = 9, accel = 7 })
  embers(k, 1, p.p, 7)
  crown(k, 1, { n = 16, len = 1.7, r = 1.25, tilt = 0.5, height = 1.5, c1 = p.p, c2 = p.s, speed = 0.35 })
  k:light(1, k.rig.parts.UpperTorso, p.p, 0.9, 9)
  orbit(k, 2, { count = 3, radius = 3.4, speed = 0.9, bob = 0.5, size = 0.7, c1 = p.a, c2 = p.p, trail = 0.5, tiltX = 0.15 })
  risingRings(k, 2, { a = 1.8, b = 2.4, color = p.p, d0 = 3.2, d1 = 4.6, w = 9, h = 7 })
  seal(k, 3, sealSpec(24, { p.p, p.s, p.a }, {
    { spin = 0.12, elements = { { t = "ring", r = 0.49, w = 10, c = 1 }, { t = "ticks", n = 48, r0 = 0.455, r1 = 0.485, w = 4, c = 2 }, { t = "poly", n = 12, m = 5, r = 0.42, w = 5, c = 1 }, { t = "dots", n = 12, r = 0.45, d = 18, c = 3 } } },
    { spin = -0.2, elements = { { t = "ring", r = 0.33, w = 6, c = 2 }, { t = "rays", n = 12, r0 = 0.16, r1 = 0.31, w = 10, c = 1, alt = true }, { t = "ring", r = 0.15, w = 8, c = 3 }, { t = "disc", r = 0.06, c = 3 } } },
  }), {})
  pillars(k, 3, { n = 8, radius = 8, height = 26, w = 2.6, c1 = p.p, c2 = p.a, spin = 0.1 })
  local halo = seal(k, 3, sealSpec(15, { p.p, p.s, p.a }, {
    { spin = 0.08, elements = { { t = "ring", r = 0.48, w = 12, c = 1 }, { t = "rays", n = 32, r0 = 0.36, r1 = 0.47, w = 6, c = 2, alt = true }, { t = "ring", r = 0.34, w = 5, c = 3 } } },
  }, { vertical = true, brightness = 4 }), { behind = 2.8, up = 1.6 })
  groundGlow(k, 3, p.s, 26)
end

R.eclipse = function(k)
  local p = k.pal
  edge(k, p.a, 0.25)
  flames(k, 1, { spots = SPOTS_BODY, ink = p.d, body = p.d, head = p.p, tail = p.d, core = p.w, size = 2.4, life = 1.2, rate = 9, accel = 6, le = 0, tex = Util.TEX.smoke })
  embers(k, 1, p.s, 8, 120)
  converge(k, 1, { radius = 7, rate = 16, size = 0.35, c1 = p.p, c2 = p.s })
  glitch(k, 1, { a = 0.2, b = 0.6, c1 = p.p, c2 = p.a })
  local frag = seal(k, 1, sealSpec(6.4, { p.a, p.p, p.s }, {
    { spin = 0.9, elements = { { t = "ring", r = 0.48, w = 14, c = 1 } } },
    { spin = -0.6, elements = { { t = "ring", r = 0.4, w = 8, c = 2 } } },
  }, { vertical = true, brightness = 4 }), { behind = 1.0, up = 1.5 })
  orbit(k, 2, { count = 4, radius = 3.3, speed = 1.6, bob = 0.8, style = "shard", ink = p.d, c1 = p.p, tiltZ = 0.35 })
  converge(k, 2, { radius = 16, rate = 30, size = 0.5, c1 = p.s, c2 = p.p, tex = Util.TEX.implode })
  seal(k, 3, sealSpec(24, { p.p, p.a, p.d }, {
    { spin = -0.18, elements = { { t = "disc", r = 0.16, c = 3 }, { t = "ring", r = 0.18, w = 22, c = 1 }, { t = "ring", r = 0.2, w = 5, c = 2 }, { t = "rays", n = 16, r0 = 0.22, r1 = 0.36, w = 8, c = 1, alt = true }, { t = "ring", r = 0.47, w = 8, c = 1 }, { t = "poly", n = 8, m = 3, r = 0.44, w = 4, c = 2 } } },
    { spin = 0.35, elements = { { t = "ring", r = 0.4, w = 4, c = 2 }, { t = "dots", n = 8, r = 0.4, d = 16, c = 2 } } },
  }), {})
  bolts(k, 3, { a = 0.5, b = 1.1, count = 2, len = 5, thick = 0.18, c1 = p.p, c2 = p.a, key = "e" })
  pillars(k, 3, { n = 5, radius = 7, height = 20, w = 2.0, c1 = p.p, c2 = p.d, spin = -0.25 })
  groundGlow(k, 3, p.p, 24)
end

R.foudre = function(k)
  local p = k.pal
  edge(k, p.p, 0.25)
  flames(k, 1, { spots = SPOTS_BODY, ink = p.d, body = p.s, head = p.p, tail = p.d, core = p.w, size = 1.8, life = 0.7, rate = 11, accel = 12, le = 0.9, tex = Util.TEX.spark })
  embers(k, 1, p.a, 14, 180)
  bolts(k, 1, { a = 0.12, b = 0.3, count = 2, len = 3, thick = 0.12, c1 = p.p, c2 = p.a })
  k:light(1, k.rig.parts.UpperTorso, p.p, 1.4, 11)
  orbit(k, 2, { count = 3, radius = 3.0, speed = 3.2, bob = 0.9, size = 0.6, c1 = p.a, c2 = p.p, trail = 0.35, tiltZ = 0.5 })
  bolts(k, 2, { a = 0.25, b = 0.6, count = 1, len = 7, thick = 0.2, c1 = p.p, c2 = p.a, key = "f" })
  seal(k, 3, sealSpec(22, { p.p, p.s, p.a }, {
    { spin = 0.7, elements = { { t = "ring", r = 0.49, w = 8, c = 1 }, { t = "poly", n = 6, m = 2, r = 0.44, w = 8, c = 2 }, { t = "ticks", n = 36, r0 = 0.45, r1 = 0.485, w = 4, c = 3 } } },
    { spin = -1.3, elements = { { t = "poly", n = 6, m = 1, r = 0.3, w = 6, c = 1 }, { t = "ring", r = 0.28, w = 5, c = 3 }, { t = "dots", n = 6, r = 0.3, d = 20, c = 1 } } },
  }), {})
  k:tick(function(dt, t, sl)
    if sl[3] < 0.3 then return end
    k:every("strike", 0.5, 1.1, dt, function()
      local g = k:ground()
      local a = Util.rand(0, math.pi * 2)
      local r = Util.rand(5, 10)
      local base = g + Vector3.new(math.cos(a) * r, 0, math.sin(a) * r)
      Util.bolt(base + Vector3.new(0, 34, 0), base, 9, 2.0, 0.32, p.a, 0.18)
      Util.bolt(base + Vector3.new(0, 34, 0), base, 9, 2.4, 0.7, p.p, 0.14)
      Util.shockRing(CFrame.new(base.X, base.Y + 0.1, base.Z), 1, 7, 0.4, p.p, 14, 1)
      Util.flash(CFrame.new(base.X, base.Y + 0.6, base.Z), 2.4, 0.4, 0.2, p.a)
    end)
  end)
  groundGlow(k, 3, p.s, 22)
end

R.abysse = function(k)
  local p = k.pal
  edge(k, p.p, 0.3)
  ribbons(k, 1, { n = 3, src = { "RightUpperArm", "LeftUpperArm", "LowerTorso" }, radius = 3.0, speed = 1.1, w = 1.4, curve = 3, c1 = p.p, c2 = p.s })
  for _, spot in ipairs({ { "UpperTorso", Vector3.new(0, 0.4, 0) }, { "LowerTorso", Vector3.new(0, 0, 0) } }) do
    local a = k:att(spot[1], spot[2])
    k:emit(1, a, { Texture = Util.TEX.glow, Color = Util.csq2(p.a, p.p), LightEmission = 0.6, Size = Util.nsq({ { 0, 0.1 }, { 0.5, 0.3 }, { 1, 0.15 } }), Lifetime = NumberRange.new(1.4, 2.2), Speed = NumberRange.new(0.5, 1.4), SpreadAngle = Vector2.new(80, 80), Acceleration = Vector3.new(0, 3.5, 0), Transparency = Util.nsq({ { 0, 1 }, { 0.2, 0.45 }, { 0.8, 0.5 }, { 1, 1 } }) }, 12)
  end
  local eye = seal(k, 1, sealSpec(3.4, { p.a, p.p, p.d }, { { spin = 0, elements = { { t = "eye", r = 0.46, w = 18, c = 1, c2 = 2, c3 = 3 } } } }, { vertical = true, brightness = 3 }), { behind = 0.8, up = 3.3 })
  orbit(k, 2, { count = 3, radius = 3.0, speed = 0.7, bob = 0.7, size = 1.3, c1 = p.p, c2 = p.s, mat = Enum.Material.ForceField, tiltX = 0.25 })
  risingRings(k, 2, { a = 1.2, b = 1.6, color = p.p, d0 = 3.6, d1 = 5.2, w = 8, h = 6, life = 1.4 })
  ripples(k, 3, { a = 0.8, b = 1.0, d0 = 1, d1 = 24, life = 1.8, color = p.p, w0 = 12 })
  seal(k, 3, sealSpec(24, { p.p, p.s, p.a }, {
    { spin = 0.15, elements = { { t = "ring", r = 0.49, w = 9, c = 1 }, { t = "ring", r = 0.4, w = 4, c = 2 }, { t = "petals", n = 6, r0 = 0.1, r1 = 0.38, pw = 0.14, w = 5, c = 1 }, { t = "dots", n = 24, r = 0.45, d = 10, c = 3 } } },
  }), {})
  pillars(k, 3, { n = 5, radius = 7, height = 18, w = 2.2, c1 = p.p, c2 = p.a, spin = 0.2 })
  groundGlow(k, 3, p.s, 24)
end

R.sylve = function(k)
  local p = k.pal
  edge(k, p.p, 0.3)
  orbit(k, 1, { count = 12, radius = 2.2, rise = 0.5, span = 7, style = "leaf", c1 = p.p, speed = 1.4, breathe = 0.08 })
  orbit(k, 1, { count = 8, radius = 2.6, rise = 0.3, span = 6, size = 0.25, c1 = p.w, c2 = p.s, speed = 0.9, bob = 0.3 })
  embers(k, 1, p.s, 6, 160)
  k:light(1, k.rig.parts.UpperTorso, p.p, 0.7, 9)
  orbit(k, 2, { count = 6, radius = 3.2, speed = -0.8, style = "leaf", c1 = p.a, rise = 0.25, span = 5, height = 1 })
  orbit(k, 2, { count = 34, radius = 1.9, rise = 0.18, span = 7.5, size = 0.32, c1 = p.s, c2 = p.p, speed = 1.7, breathe = 0.06 })
  risingRings(k, 2, { a = 2.4, b = 3.0, color = p.s, d0 = 3.0, d1 = 4.2, w = 7, h = 6, life = 1.8 })
  seal(k, 3, sealSpec(24, { p.p, p.s, p.a }, {
    { spin = 0.1, elements = { { t = "ring", r = 0.49, w = 9, c = 1 }, { t = "petals", n = 8, r0 = 0.12, r1 = 0.44, pw = 0.2, w = 6, c = 1 }, { t = "petals", n = 8, r0 = 0.1, r1 = 0.3, pw = 0.12, w = 5, c = 3, rot = 22.5 }, { t = "dots", n = 16, r = 0.47, d = 12, c = 2 } } },
    { spin = -0.15, elements = { { t = "ring", r = 0.1, w = 10, c = 2 }, { t = "disc", r = 0.04, c = 3 } } },
  }), {})
  pillars(k, 3, { n = 6, radius = 7, height = 20, w = 2.0, c1 = p.p, c2 = p.s, spin = 0.12 })
  groundGlow(k, 3, p.p, 24)
end

R.chronos = function(k)
  local p = k.pal
  edge(k, p.p, 0.3)
  embers(k, 1, p.s, 8, 120)
  local waist = seal(k, 1, sealSpec(5, { p.p, p.s, p.a }, {
    { spin = 0, elements = { { t = "ring", r = 0.49, w = 8, c = 1 }, { t = "ticks", n = 12, r0 = 0.4, r1 = 0.48, w = 6, c = 2 }, { t = "hand", name = "h1", len = 0.34, w = 12, c = 2 } } },
  }), { y = 0 })
  waist.part.Size = Vector3.new(5, 0.1, 5)
  waist.onWaist = true
  k:tick(function(dt, t)
    waist.part.CFrame = CFrame.new(k:center() + Vector3.new(0, 0.1, 0))
    local n = math.floor(t * 2)
    local u = math.clamp((t * 2 - n) * 5, 0, 1)
    waist.refs.h1.Rotation = (n + Util.outBack(u)) * 30
  end)
  orbit(k, 2, { count = 4, radius = 3.2, step = 0.5, stepAngle = math.pi / 2 / 1, style = "tick", c1 = p.p, c2 = p.s, size = 0.6, tiltX = 0.12 })
  risingRings(k, 2, { a = 1.0, b = 1.0, color = p.s, d0 = 3.4, d1 = 4.4, w = 6, h = 6, life = 0.9 })
  local gear = function(D, spin, teeth, ph)
    return sealSpec(D, { p.p, p.s, p.a }, { { spin = spin, phase = ph, elements = { { t = "ring", r = 0.4, w = 8, c = 1 }, { t = "ticks", n = teeth, r0 = 0.4, r1 = 0.49, w = 10, c = 2 }, { t = "ring", r = 0.16, w = 6, c = 1 }, { t = "rays", n = 6, r0 = 0.16, r1 = 0.38, w = 5, c = 3 } } } })
  end
  seal(k, 3, sealSpec(26, { p.p, p.s, p.a }, {
    { spin = 0.12, elements = { { t = "ring", r = 0.49, w = 10, c = 1 }, { t = "ticks", n = 60, r0 = 0.455, r1 = 0.485, w = 3, c = 3 }, { t = "ticks", n = 12, r0 = 0.42, r1 = 0.485, w = 8, c = 2 } } },
    { spin = -0.25, elements = { { t = "ring", r = 0.32, w = 5, c = 2 }, { t = "poly", n = 12, m = 5, r = 0.3, w = 3, c = 1 } } },
  }), {})
  local g1 = seal(k, 3, gear(9, 0.9, 16, 0), { y = 0.1 })
  local g2 = seal(k, 3, gear(6, -1.35, 12, 0.3), { y = 0.1 })
  k:tick(function(dt, t)
    local g = k:ground()
    g1.part.CFrame = CFrame.new(g.X + 6.5, g.Y + 0.1, g.Z + 4)
    g2.part.CFrame = CFrame.new(g.X - 6, g.Y + 0.1, g.Z - 5)
  end)
  local clock = seal(k, 3, sealSpec(16, { p.p, p.s, p.a }, {
    { spin = 0, elements = { { t = "ring", r = 0.49, w = 12, c = 1 }, { t = "ticks", n = 12, r0 = 0.4, r1 = 0.47, w = 10, c = 2 }, { t = "ticks", n = 60, r0 = 0.44, r1 = 0.47, w = 3, c = 3 }, { t = "hand", name = "sec", len = 0.4, w = 8, c = 2 }, { t = "hand", name = "min", len = 0.3, w = 14, c = 1 }, { t = "disc", r = 0.03, c = 2 } } },
  }, { vertical = true, brightness = 4 }), { behind = 2.8, up = 1.6 })
  k:tick(function(dt, t)
    local n = math.floor(t)
    local u = math.clamp((t - n) * 6, 0, 1)
    clock.refs.sec.Rotation = (n + Util.outBack(u)) * 6
    clock.refs.min.Rotation = t * 0.5
  end)
  groundGlow(k, 3, p.s, 22)
end

------------------------------------------------------------------ API
function Aura.new(rig, id)
  local k = newKit(rig, id)
  R[id](k)
  k:applyLayers()
  return k
end

function Kit:setTarget(s) self.target = math.clamp(s, 0, 1) end
function Kit:setIntensity(s) self.target = s self.s = s end
function Kit:getIntensity() return self.target end

function Kit:setSleep(flag)
  if flag == self.sleeping then return end
  self.sleeping = flag
  if flag then
    self.sl = { 0, 0, 0 }
    self:applyLayers()
  else
    self.s = -1 -- force le recalcul
  end
end

local function layers(s)
  return Util.smooth((s - 0.02) / 0.33), Util.smooth((s - 0.28) / 0.4), Util.smooth((s - 0.62) / 0.38)
end

function Kit:update(dt, t, camPos)
  if self.sleeping then return end
  self.cam = camPos or self.cam
  local diff = self.target - self.s
  if math.abs(diff) > 0.001 or self.s < 0 then
    self.s = (self.s < 0) and self.target or (self.s + diff * math.min(1, dt * 3))
    local a, b, c = layers(self.s)
    self.sl = { a, b, c }
    self:applyLayers()
  end
  if self.s <= 0.02 then return end
  for _, fn in ipairs(self.ticks) do
    local ok, err = pcall(fn, dt, t, self.sl)
    if not ok then
      Util.errors[#Util.errors + 1] = "aura " .. self.id .. " : " .. tostring(err)
      warn("[ComboKit] aura " .. self.id .. " : " .. tostring(err))
    end
  end
end

-- éveil : événement mis en scène (anneaux au sol + flash + colonne), pas un état
function Kit:burst(power)
  power = power or 1
  local g = self:ground()
  local p = self.pal
  Util.flash(CFrame.new(g.X, g.Y + 3, g.Z), 1, 12 * power, 0.35, p.w)
  for i = 1, 3 do
    Util.shockRing(CFrame.new(g.X, g.Y + 0.1, g.Z), 2, 20 * power + i * 6, 0.7 + i * 0.12, i == 2 and p.a or p.p, 26, 2, (i - 1) * 0.08)
  end
  local col = Util.part({ Shape = Enum.PartType.Cylinder, Size = Vector3.new(40, 5, 5), CFrame = CFrame.new(g.X, g.Y + 20, g.Z) * CFrame.Angles(0, 0, math.pi / 2), Color = p.p, Transparency = 0.35 })
  Util.over(0.6, function(a)
    local w = 5 * (1 - a * 0.9)
    col.Size = Vector3.new(40 + a * 20, w, w)
    col.Transparency = 0.35 + a * 0.65
  end, function() col:Destroy() end)
end

function Kit:destroy()
  self.folder:Destroy()
  self.ticks = {}
  self.regs = {}
end

return Aura
