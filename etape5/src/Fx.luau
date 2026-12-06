-- Fx : effets de frappe SOBRES, pour des coups qu'on répète des centaines de fois.
-- Règles : peu de choses à l'écran, très courtes (0,05 à 0,3 s), fines, une seule couleur d'accent (l'or des poings).
-- Le poids vient du temps (arrêt sur image, recul de la cible, secousse), pas de la taille des effets.
-- Rien n'est un aplat : la traînée est un ruban effilé (cœur clair + halo + filaments), l'impact une étoile de rayons
-- fins, l'onde un anneau brisé et irrégulier, la poussière une texture de fumée, les fissures des lignes en zigzag.
local Util = require(script.Parent.Util)
local N = Util.N
local V3 = Vector3.new
local C = Color3.fromRGB

local Fx = {}
Fx.COL = {
  gold = C(255, 200, 90), gold2 = C(255, 232, 160), white = C(255, 250, 236), amber = C(255, 150, 40),
  dust = C(176, 150, 118), dust2 = C(130, 108, 84), crack = C(46, 36, 30), red = C(220, 60, 50),
}
local K = Fx.COL

local host
local function getHost()
  if host and host.Parent then return host end
  host = Util.part({ Name = "FxHote", Transparency = 1, Size = V3(0.2, 0.2, 0.2), CFrame = CFrame.new(), Material = Enum.Material.SmoothPlastic })
  return host
end
local function camPos() local c = workspace.CurrentCamera return c and c.CFrame.Position or V3(0, 20, 40) end

------------------------------------------------------------------ ruban (traînée des poings)
local Stroke = {}
Stroke.__index = Stroke
local active = {}
local loop

local function ensureLoop()
  if loop then return end
  loop = Util.every(function(dt)
    for i = #active, 1, -1 do
      local s = active[i]
      local ok, dead = pcall(s.step, s, dt)
      if not ok then
        Util.errors[#Util.errors + 1] = "ruban : " .. tostring(dead)
        dead = true
      end
      if dead then
        s:destroy()
        table.remove(active, i)
      end
    end
    return false
  end)
end

-- opts : width, life, color (halo), core (cœur), filaments (nb), coreScale
function Fx.trail(opts)
  ensureLoop()
  local s = setmetatable({}, Stroke)
  s.width = opts.width or 0.8
  s.life = opts.life or 0.22
  s.pts = {}
  s.t = 0
  s.done = false
  s.folder = N("Folder", { Name = "Ruban" }, Util.fxRoot())
  s.layers = {}
  local function layer(def) s.layers[#s.layers + 1] = def end
  layer({ scale = 1, color = opts.color or K.gold, tr = opts.tr or 0.55, le = 1, bright = 1.5, z = 0, lifeK = 0.8, off = 0 })
  layer({ scale = opts.coreScale or 0.3, color = opts.core or K.white, tr = 0, le = 1, bright = 3, z = 1, lifeK = 1, off = 0 })
  for i = 1, (opts.filaments or 2) do
    local side = (i % 2 == 0) and 1 or -1
    layer({ scale = Util.rand(0.05, 0.09), color = opts.color or K.gold, tr = 0.1, le = 1, z = 0.5, lifeK = Util.rand(0.6, 1.2), off = side * Util.rand(0.7, 1.2), gap = 0.25, stop = 1 })
  end
  for _, L in ipairs(s.layers) do L.atts, L.beams, L.head = {}, {}, 1 end
  active[#active + 1] = s
  return s
end

-- ajoute un point ; w = pression (0..1.5)
function Stroke:add(p, w)
  w = w or 1
  local prev = self.pts[#self.pts]
  local dir = prev and (p - prev.p) or nil
  if prev and dir.Magnitude < 0.05 then return end
  local idx = #self.pts + 1
  local perp = V3(0, 1, 0)
  if dir then
    local tc = (camPos() - p)
    local c = dir:Cross(tc)
    if c.Magnitude > 1e-4 then perp = c.Unit end
  end
  self.pts[idx] = { p = p, w = w, t = self.t }
  local h = getHost()
  for _, L in ipairs(self.layers) do
    local pos = p + perp * (L.off * 0.5 * self.width * w)
    local a = Instance.new("Attachment")
    a.Position = pos
    a.Parent = h
    L.atts[idx] = a
    if idx > 1 and L.atts[idx - 1] and not (L.gap and Util.chance(L.gap)) and not L.stopped then
      local b = Instance.new("Beam")
      b.Attachment0 = L.atts[idx - 1]
      b.Attachment1 = a
      b.FaceCamera = true
      b.Segments = 1
      b.Color = ColorSequence.new(L.color)
      b.Transparency = NumberSequence.new(L.tr)
      b.LightEmission = L.le
      b.LightInfluence = 0
      b.Brightness = L.bright or 1
      b.ZOffset = L.z
      if L.tex then
        b.Texture = L.tex
        b.TextureMode = Enum.TextureMode.Wrap
        b.TextureLength = 3
        b.TextureSpeed = 0
      end
      b.Width0 = self.width * L.scale * prev.w
      b.Width1 = self.width * L.scale * w
      b.Parent = self.folder
      L.beams[idx] = b
    end
  end
end

-- termine le trait : la fin s'effile (relève du pinceau)
function Stroke:finish(flick)
  local n = #self.pts
  local k = math.min(n - 1, flick or 4)
  for i = 0, k - 1 do
    local p = self.pts[n - i]
    if p then p.w = p.w * ((i + 1) / (k + 1)) * 0.9 end
  end
  for _, L in ipairs(self.layers) do
    for i = math.max(2, n - k), n do
      local b = L.beams[i]
      if b then
        b.Width0 = self.width * L.scale * self.pts[i - 1].w
        b.Width1 = self.width * L.scale * self.pts[i].w
      end
    end
  end
  self.done = true
end

local function shrink(age, life)
  local u = age / life
  if u <= 0.3 then return 1 end
  if u >= 1 then return 0 end
  local x = (u - 0.3) / 0.7
  return 1 - x * x * (3 - 2 * x)
end

function Stroke:step(dt)
  self.t = self.t + dt
  local alive = false
  local n = #self.pts
  for _, L in ipairs(self.layers) do
    local life = self.life * L.lifeK
    local thresh = life * 0.3
    local i = L.head
    while i <= n do
      local p = self.pts[i]
      local age = self.t - p.t
      if age < thresh then alive = true break end
      local k = shrink(age, life)
      local wi = self.width * L.scale * p.w * k
      local b = L.beams[i]
      if b then b.Width1 = wi end
      local nb = L.beams[i + 1]
      if nb then nb.Width0 = wi end
      if k <= 0 and i == L.head then
        if b then b:Destroy() L.beams[i] = nil end
        if L.atts[i - 1] then L.atts[i - 1]:Destroy() L.atts[i - 1] = nil end
        L.head = i + 1
      elseif k > 0 then
        alive = true
      end
      i = i + 1
    end
  end
  return self.done and not alive
end

function Stroke:destroy()
  for _, L in ipairs(self.layers) do
    for _, a in pairs(L.atts) do if a then a:Destroy() end end
  end
  if self.folder then self.folder:Destroy() end
  self.folder = nil
end

------------------------------------------------------------------ rayon effilé (Beam entre deux points, large -> pointe)
local function ray(folder, a, b, w, color, tr, le)
  local h = getHost()
  local a0 = Instance.new("Attachment") a0.Position = a a0.Parent = h
  local a1 = Instance.new("Attachment") a1.Position = b a1.Parent = h
  local bm = Instance.new("Beam")
  bm.Attachment0, bm.Attachment1 = a0, a1
  bm.FaceCamera = true
  bm.Segments = 1
  bm.Color = ColorSequence.new(color)
  bm.Transparency = NumberSequence.new(tr or 0)
  bm.LightEmission = le or 1
  bm.LightInfluence = 0
  bm.Brightness = 2
  bm.Width0, bm.Width1 = w, 0.02
  bm.Parent = folder
  return { a0 = a0, a1 = a1, b = bm, w = w }
end
local function freeRays(list) for _, r in ipairs(list) do r.a0:Destroy() r.a1:Destroy() end end

-- étoile d'impact : 6 à 9 rayons fins de longueurs inégales, dans le plan face caméra ; dure ~0,1 s
function Fx.star(pos, size, color, life)
  local folder = N("Folder", { Name = "Etoile" }, Util.fxRoot())
  local cam = camPos()
  local f = (pos - cam).Unit
  local r = f:Cross(V3(0, 1, 0))
  if r.Magnitude < 1e-3 then r = V3(1, 0, 0) end
  r = r.Unit
  local u = r:Cross(f).Unit
  local list = {}
  local n = Util.randInt(6, 9)
  local a0 = Util.rand(0, math.pi)
  for i = 1, n do
    local a = a0 + (i / n) * math.pi * 2 + Util.rand(-0.2, 0.2)
    local d = r * math.cos(a) + u * math.sin(a)
    local len = size * (i % 2 == 0 and Util.rand(0.9, 1.2) or Util.rand(0.4, 0.65))
    local item = ray(folder, pos + d * size * 0.08, pos + d * len, size * 0.1, (i % 3 == 0) and (color or K.gold) or K.white, 0, 1)
    item.d, item.len = d, len
    list[#list + 1] = item
  end
  life = life or 0.11
  Util.over(life, function(k)
    local e = Util.outCubic(k)
    for _, it in ipairs(list) do
      it.a1.Position = pos + it.d * it.len * (0.6 + 0.6 * e)
      it.a0.Position = pos + it.d * it.len * 0.5 * e
      it.b.Width0 = it.w * (1 - k)
      it.b.Transparency = NumberSequence.new(k * k)
    end
  end, function() freeRays(list) folder:Destroy() end)
end

-- onde de choc : anneau brisé (arcs de largeur irrégulière, avec des trous), orienté par sa normale
function Fx.ring(pos, normal, r0, r1, dur, width, color)
  local folder = N("Folder", { Name = "Onde" }, Util.fxRoot())
  normal = normal.Unit
  local a = normal:Cross(V3(0, 1, 0))
  if a.Magnitude < 1e-3 then a = normal:Cross(V3(1, 0, 0)) end
  a = a.Unit
  local b = normal:Cross(a).Unit
  local n = 18
  local h = getHost()
  local atts, beams = {}, {}
  for i = 0, n do
    local at = Instance.new("Attachment") at.Parent = h
    atts[i] = at
  end
  local ws = {}
  for i = 1, n do
    if not Util.chance(0.2) then
      local bm = Instance.new("Beam")
      bm.Attachment0, bm.Attachment1 = atts[i - 1], atts[i]
      bm.FaceCamera = true
      bm.Segments = 1
      bm.Color = ColorSequence.new(color or K.gold2)
      bm.LightEmission = 1
      bm.LightInfluence = 0
      bm.Brightness = 1.6
      bm.Parent = folder
      beams[i] = bm
      ws[i] = Util.rand(0.4, 1.1)
    end
  end
  local spin = Util.rand(0, math.pi * 2)
  local function place(r)
    for i = 0, n do
      local t = spin + (i / n) * math.pi * 2
      atts[i].Position = pos + (a * math.cos(t) + b * math.sin(t)) * r * (1 + 0.04 * math.sin(i * 2.3))
    end
  end
  place(r0)
  Util.over(dur, function(k)
    local e = Util.outCubic(k)
    place(Util.lerp(r0, r1, e))
    for i, bm in pairs(beams) do
      local w = width * ws[i] * (1 - k)
      bm.Width0, bm.Width1 = w, w * 0.8
      bm.Transparency = NumberSequence.new(k)
    end
  end, function()
    for i = 0, n do atts[i]:Destroy() end
    folder:Destroy()
  end)
end

-- ruban libre le long d'une liste de points (chemin d'un pas de l'ombre, passe, etc.)
function Fx.streak(pts, width, life, color, core)
  local s = Fx.trail({ width = width, life = life, color = color, core = core, filaments = 1 })
  local n = #pts
  for i, p in ipairs(pts) do
    local u = (i - 1) / math.max(1, n - 1)
    s:add(p, 0.3 + 0.9 * math.sin(math.pi * math.clamp(u, 0.05, 0.95)) ^ 0.6)
  end
  s:finish(2)
  return s
end

-- marque de coupe : un trait fin et légèrement courbe qui traverse le point d'impact, le long du geste de la lame
function Fx.cut(pos, dir, len, color, width, life)
  local d = dir.Magnitude > 1e-3 and dir.Unit or V3(1, 0, 0)
  local bend = d:Cross(V3(0, 1, 0))
  bend = bend.Magnitude > 1e-3 and bend.Unit or V3(0, 0, 1)
  local s = Fx.trail({ width = width or 0.4, life = life or 0.14, color = color or K.gold, core = K.white, filaments = 1 })
  local pts = { pos - d * len * 0.5, pos - d * len * 0.2 + bend * len * 0.05, pos + bend * len * 0.07, pos + d * len * 0.25 + bend * len * 0.05, pos + d * len * 0.5 }
  for i, p in ipairs(pts) do s:add(p, 0.25 + 0.95 * math.sin(math.pi * (i - 1) / (#pts - 1)) ^ 0.7) end
  s:finish(2)
  return s
end

-- lignes de vitesse : n traits fins parallèles au coup, qui filent devant le poing
function Fx.speedLines(from, dir, n, len, spread, life, color)
  local folder = N("Folder", { Name = "Vitesse" }, Util.fxRoot())
  dir = dir.Unit
  local side = dir:Cross(V3(0, 1, 0))
  if side.Magnitude < 1e-3 then side = V3(1, 0, 0) end
  side = side.Unit
  local up = side:Cross(dir).Unit
  local list = {}
  for i = 1, n do
    local o = side * Util.rand(-spread, spread) + up * Util.rand(-spread, spread) * 0.7
    local l = len * Util.rand(0.6, 1.1)
    local back = from + o - dir * Util.rand(0, len * 0.3)
    local item = ray(folder, back + dir * l, back, Util.rand(0.08, 0.16), color or K.gold2, 0.1, 1)
    item.s, item.l = back, l
    list[#list + 1] = item
  end
  life = life or 0.16
  Util.over(life, function(k)
    local e = Util.outQuad(k)
    for _, it in ipairs(list) do
      it.a0.Position = it.s + dir * it.l * (1 + e * 0.6)
      it.a1.Position = it.s + dir * it.l * e * 1.2
      it.b.Transparency = NumberSequence.new(k)
    end
  end, function() freeRays(list) folder:Destroy() end)
end

-- étincelles : rafale de particules dorées dans un cône autour de dir (Emit, pas de flux continu)
local sparkHost
function Fx.sparks(pos, dir, n, speed, color)
  local h = Util.host(CFrame.lookAt(pos, pos + (dir.Magnitude > 0.01 and dir or V3(0, 1, 0))), 0.2)
  local e = Util.emitter(h, {
    Texture = Util.TEX.spark, Color = ColorSequence.new(K.white, color or K.gold), LightEmission = 1, Rate = 0,
    Lifetime = NumberRange.new(0.12, 0.3), Speed = NumberRange.new(speed * 0.5, speed), SpreadAngle = Vector2.new(38, 38),
    EmissionDirection = Enum.NormalId.Front, Drag = 6, Acceleration = V3(0, -30, 0),
    Size = Util.nsq({ { 0, 0.32 }, { 1, 0 } }), Transparency = Util.nsq({ { 0, 0 }, { 1, 0.6 } }),
  })
  pcall(function() e:Emit(n) end)
  Util.debris(h, 0.5)
end

-- poussière au sol : bouffée de fumée beige, poussée dans dir
function Fx.dust(pos, n, size, dir, life)
  dir = dir or V3(0, 0, 0)
  local h = Util.host(CFrame.new(pos + V3(0, 0.3, 0)), 0.2)
  h.Size = V3(size, 0.2, size)
  local e = Util.emitter(h, {
    Texture = Util.TEX.smoke, Color = ColorSequence.new(K.dust, K.dust2), LightEmission = 0, LightInfluence = 1, Rate = 0,
    Shape = Enum.ParticleEmitterShape.Box, Lifetime = NumberRange.new((life or 0.7) * 0.6, life or 0.7), Speed = NumberRange.new(2, 6),
    SpreadAngle = Vector2.new(70, 70), EmissionDirection = Enum.NormalId.Top, Drag = 4, Acceleration = dir * 6 + V3(0, 2, 0),
    Size = Util.nsq({ { 0, size * 0.4 }, { 1, size * 1.1 } }), Transparency = Util.nsq({ { 0, 0.45 }, { 0.5, 0.7 }, { 1, 1 } }),
    Rotation = NumberRange.new(0, 360), RotSpeed = NumberRange.new(-60, 60),
  })
  pcall(function() e:Emit(n) end)
  Util.debris(h, (life or 0.7) + 0.3)
end

-- cailloux : petits éclats qui sautent et retombent (finisseurs seulement)
function Fx.debris(pos, n, power)
  local folder = N("Folder", { Name = "Eclats" }, Util.fxRoot())
  local list = {}
  for i = 1, n do
    local s = Util.rand(0.2, 0.45)
    local p = Util.part({ Size = V3(s, s * 0.7, s), CFrame = CFrame.new(pos) * CFrame.Angles(Util.rand(0, 6), Util.rand(0, 6), 0), Color = (i % 2 == 0) and K.dust2 or K.crack,
      Material = Enum.Material.Slate, CastShadow = false }, folder)
    local a = Util.rand(0, math.pi * 2)
    list[#list + 1] = { p = p, v = V3(math.cos(a) * Util.rand(4, 9), Util.rand(10, 18) * power, math.sin(a) * Util.rand(4, 9)), x = pos, r = Util.rand(-8, 8) }
  end
  local t = 0
  Util.every(function(dt)
    t = t + dt
    for _, it in ipairs(list) do
      if it.x.Y > 0.1 or it.v.Y > 0 then
        it.v = it.v + V3(0, -70 * dt, 0)
        it.x = it.x + it.v * dt
        if it.x.Y < 0.1 then it.x = V3(it.x.X, 0.1, it.x.Z) it.v = V3(0, 0, 0) end
      end
      it.p.CFrame = CFrame.new(it.x) * CFrame.Angles(t * it.r, t * it.r * 0.7, 0)
      if t > 1.0 then it.p.Transparency = math.min(1, (t - 1.0) / 0.4) end
    end
    if t > 1.4 then folder:Destroy() return true end
    return false
  end)
end

-- fissures au sol : lignes brisées sombres qui partent du centre, s'effacent lentement
function Fx.cracks(pos, r, n, life)
  local folder = N("Folder", { Name = "Fissures" }, Util.fxRoot())
  local segs = {}
  local a0 = Util.rand(0, math.pi * 2)
  for i = 1, n do
    local a = a0 + (i / n) * math.pi * 2 + Util.rand(-0.25, 0.25)
    local p = V3(pos.X, 0.04, pos.Z)
    local len = r * Util.rand(0.5, 1)
    local steps = 4
    local w = 0.32
    for k = 1, steps do
      a = a + Util.rand(-0.5, 0.5)
      local q = p + V3(math.cos(a), 0, math.sin(a)) * (len / steps)
      local d = q - p
      segs[#segs + 1] = Util.part({ Size = V3(w, 0.03, d.Magnitude + w * 0.5), CFrame = CFrame.lookAt((p + q) / 2, q), Color = K.crack, Material = Enum.Material.SmoothPlastic, CastShadow = false }, folder)
      w = w * 0.72
      p = q
    end
  end
  life = life or 2
  Util.over(life, function(k)
    local tr = math.max(0, (k - 0.6) / 0.4)
    for _, s in ipairs(segs) do s.Transparency = tr end
  end, function() folder:Destroy() end)
end

-- rassemblement (charge) : de fines étincelles convergent vers le poing ; appelé en boucle pendant la charge
function Fx.gather(center, radius, n, color)
  local folder = N("Folder", { Name = "Charge" }, Util.fxRoot())
  local list = {}
  for i = 1, n do
    local d = V3(Util.rand(-1, 1), Util.rand(-0.6, 1), Util.rand(-1, 1))
    if d.Magnitude < 0.1 then d = V3(0, 1, 0) end
    d = d.Unit
    local item = ray(folder, center + d * radius, center + d * (radius + 0.9), Util.rand(0.06, 0.12), color or K.gold2, 0.1, 1)
    item.d = d
    list[#list + 1] = item
  end
  Util.over(0.18, function(k)
    local e = Util.inQuad(k)
    for _, it in ipairs(list) do
      local r = radius * (1 - e)
      it.a0.Position = center + it.d * r
      it.a1.Position = center + it.d * (r + 0.9 * (1 - k))
      it.b.Transparency = NumberSequence.new(k * 0.6)
    end
  end, function() freeRays(list) folder:Destroy() end)
end

-- éclair bref d'une boule (cœur de l'impact), très petit
function Fx.flash(pos, s0, s1, dur, color)
  return Util.flash(CFrame.new(pos), s0, s1, dur, color or K.white)
end

return Fx
