-- Ink : effets « encre et braise » (pas d'aplats géométriques : tout est un TRAIT de pinceau).
-- Un trait = une chaîne de Beams face caméra posés sur des points, avec :
--   * une pression (largeur qui enfle puis s'affine), * un lavis translucide autour (le papier boit l'encre),
--   * des poils secs (fins filaments décalés, avec des trous, qui s'arrêtent avant le trait),
--   * un cœur de braise optionnel (LightEmission), * une queue qui s'amincit avec l'âge.
-- Autres motifs : taches et gouttes au sol (SurfaceGui), gouttelettes balistiques, sceaux rouges, idéogramme peint,
-- ensō, dragon d'encre, lignes de téléportation.
local Util = require(script.Parent.Util)
local N = Util.N
local V3 = Vector3.new
local C = Color3.fromRGB

local Ink = {}
Ink.COL = {
  ink = C(14, 12, 20), ink2 = C(30, 26, 38), wash = C(70, 64, 86), ember = C(255, 100, 14), emberHot = C(255, 176, 64),
  gold = C(255, 214, 120), red = C(190, 28, 32), paper = C(244, 234, 210), cyan = C(70, 224, 236), white = C(255, 246, 228),
}
local K = Ink.COL

local host
local function getHost()
  if host and host.Parent then return host end
  host = Util.part({ Name = "EncreHote", Transparency = 1, Size = V3(0.2, 0.2, 0.2), CFrame = CFrame.new(), Material = Enum.Material.SmoothPlastic })
  return host
end
local function camPos() local c = workspace.CurrentCamera return c and c.CFrame.Position or V3(0, 20, 40) end

------------------------------------------------------------------ le trait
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
        Util.errors[#Util.errors + 1] = "trait : " .. tostring(dead)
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

-- opts : width, life, color, core (Color3|nil), glow (bool), strands (nb), wash (bool), coreScale, z
function Ink.stroke(opts)
  ensureLoop()
  local s = setmetatable({}, Stroke)
  s.width = opts.width or 1.5
  s.life = opts.life or 0.6
  s.pts = {}
  s.t = 0
  s.done = false
  s.folder = N("Folder", { Name = "Trait" }, Util.fxRoot())
  s.layers = {}
  local function layer(def) s.layers[#s.layers + 1] = def end
  if opts.wash ~= false then
    layer({ scale = 1.9, color = opts.washColor or K.wash, tr = opts.washTr or 0.7, le = 0, z = -1, lifeK = 0.6, off = 0, tex = Util.TEX.smoke })
  end
  layer({ scale = 1, color = opts.color or K.ink, tr = opts.tr or 0.02, le = 0, z = 0, lifeK = 1, off = 0 })
  for i = 1, (opts.strands or 3) do
    local side = (i % 2 == 0) and 1 or -1
    layer({ scale = Util.rand(0.06, 0.14), color = opts.color or K.ink, tr = 0.12, le = 0, z = 0.1, lifeK = Util.rand(0.45, 1.05), off = side * Util.rand(0.5, 0.95), gap = 0.18, stop = Util.rand(0.75, 1.0) })
  end
  -- 飛白 « blanc volant » : le pinceau sec laisse passer le papier en filets clairs dans l'encre
  for i = 1, (opts.feibai or 2) do
    layer({ scale = Util.rand(0.05, 0.1), color = K.paper, tr = 0.05, le = 0, z = 0.3, lifeK = Util.rand(0.5, 0.8), off = Util.rand(-0.45, 0.45), gap = 0.35 })
  end
  if opts.glow then
    layer({ scale = 0.95, color = K.emberHot, tr = 0.5, le = 1, bright = 2, z = 0.5, lifeK = 0.45, off = 0 })
  end
  if opts.core then
    layer({ scale = opts.coreScale or 0.26, color = opts.core, tr = 0, le = 1, bright = 4, z = 1, lifeK = 0.5, off = 0 })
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

-- pression d'un trait calligraphique : appui, plein, délié
function Ink.pressure(u)
  if u < 0.1 then return 0.45 + 5.5 * u end
  if u > 0.72 then return math.max(0.12, 1 - (u - 0.72) / 0.28 * 0.88) end
  return 1 + 0.08 * math.sin(u * 23)
end

-- trace un trait le long d'une polyligne en `dur` secondes. opts = opts du trait (+ spacing)
function Ink.path(points, opts, dur, onTip)
  local s = Ink.stroke(opts)
  local total, lens = 0, {}
  for i = 2, #points do lens[i] = (points[i] - points[i - 1]).Magnitude total = total + lens[i] end
  local spacing = opts.spacing or math.max(0.5, total / 40)
  local samples = {}
  local d = 0
  while d <= total do samples[#samples + 1] = d d = d + spacing end
  samples[#samples + 1] = total
  local function at(dist)
    local acc = 0
    for i = 2, #points do
      if dist <= acc + lens[i] or i == #points then
        return points[i - 1]:Lerp(points[i], math.clamp((dist - acc) / math.max(lens[i], 1e-4), 0, 1))
      end
      acc = acc + lens[i]
    end
    return points[#points]
  end
  local idx = 1
  local press = opts.pressure or Ink.pressure
  local function emitUpTo(u)
    while idx <= #samples and samples[idx] <= u * total + 1e-6 do
      local q = samples[idx] / math.max(total, 1e-4)
      local pos = at(samples[idx])
      s:add(pos, press(q))
      if onTip then onTip(pos) end
      idx = idx + 1
    end
  end
  if (dur or 0) <= 0 then
    emitUpTo(1)
    s.done = true
  else
    Util.over(dur, function(a) emitUpTo(a) end, function() emitUpTo(1) s.done = true end)
  end
  return s
end

------------------------------------------------------------------ taches au sol
local splats = {}
-- tache d'encre : goutte principale, satellites, giclures allongées dans la direction dir
function Ink.splat(pos, r, opts)
  opts = opts or {}
  local color = opts.color or K.ink
  local part = Util.part({ Name = "Tache", Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = V3(r * 2, 0.05, r * 2),
    CFrame = CFrame.new(pos.X, 0.04 + Util.rand(0, 0.02), pos.Z) * CFrame.Angles(0, Util.rand(0, 6.28), 0) })
  local sg = N("SurfaceGui", { Face = Enum.NormalId.Top, CanvasSize = Vector2.new(256, 256), LightInfluence = 0, Brightness = 1, ResetOnSpawn = false }, part)
  local grp = N("CanvasGroup", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, GroupTransparency = 0 }, sg)
  local function blob(x, y, s, sy, rot, col, tr)
    local f = N("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(x, y), Size = UDim2.fromScale(s, sy or s), Rotation = rot or 0,
      BackgroundColor3 = col or color, BackgroundTransparency = tr or 0, BorderSizePixel = 0 }, grp)
    N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, f)
    return f
  end
  if opts.mini then
    blob(0.5, 0.5, 0.5, 0.42, Util.rand(0, 180))
    blob(0.5 + Util.rand(-0.3, 0.3), 0.5 + Util.rand(-0.3, 0.3), 0.14)
  else
  blob(0.5, 0.5, 0.62, 0.62, 0, opts.bleed or K.wash, 0.72)  -- le papier boit l'encre
  blob(0.5, 0.5, 0.36, 0.3, Util.rand(0, 180))
  for i = 1, 4 do blob(0.5 + Util.rand(-0.1, 0.1), 0.5 + Util.rand(-0.1, 0.1), Util.rand(0.14, 0.26), Util.rand(0.12, 0.22), Util.rand(0, 180)) end
  local dirA = opts.dir and math.atan2(opts.dir.Z, opts.dir.X) or nil
  for i = 1, opts.n or 9 do
    local a = dirA and (dirA + Util.rand(-0.9, 0.9)) or Util.rand(0, 6.28)
    local d = Util.rand(0.2, 0.46)
    local x, y = 0.5 + math.cos(a) * d, 0.5 + math.sin(a) * d
    local len = Util.rand(0.06, 0.22)
    blob(0.5 + math.cos(a) * (d - len / 2), 0.5 + math.sin(a) * (d - len / 2), len, Util.rand(0.015, 0.04), math.deg(a))
    blob(x, y, Util.rand(0.025, 0.07))
  end
  if opts.ember then
    for i = 1, 4 do blob(0.5 + Util.rand(-0.25, 0.25), 0.5 + Util.rand(-0.25, 0.25), Util.rand(0.03, 0.08), nil, 0, K.ember, 0) end
  end
  end
  local life = opts.life or 7
  splats[#splats + 1] = part
  if #splats > 45 then
    local old = table.remove(splats, 1)
    if old and old.Parent then old:Destroy() end
  end
  Util.over(0.12, function(a) part.Size = V3(r * 2 * (0.6 + 0.4 * Util.outCubic(a)), 0.05, r * 2 * (0.6 + 0.4 * Util.outCubic(a))) end)
  Util.over(life * 0.4, function(a) grp.GroupTransparency = a end, function() if part.Parent then part:Destroy() end end, life * 0.6)
  return part
end

-- gouttelettes balistiques : retombent et laissent une tache
function Ink.droplets(pos, n, speed, opts)
  opts = opts or {}
  local color = opts.color or K.ink
  for i = 1, n do
    local s = Util.rand(0.18, 0.45) * (opts.size or 1)
    local hot = Util.chance(opts.emberP or 0)
    local b = Util.ball(CFrame.new(pos), s, hot and K.ember or color, 0)
    b.Material = hot and Enum.Material.Neon or Enum.Material.SmoothPlastic
    local dir = opts.dir and (opts.dir + V3(Util.rand(-0.7, 0.7), Util.rand(0.2, 1.1), Util.rand(-0.7, 0.7))) or V3(Util.rand(-1, 1), Util.rand(0.4, 1.4), Util.rand(-1, 1))
    local v = dir.Unit * Util.rand(speed * 0.4, speed)
    local p = pos
    local t = 0
    Util.every(function(dt)
      t = t + dt
      v = v + V3(0, -60, 0) * dt
      p = p + v * dt
      if not b.Parent then return true end
      if p.Y <= 0.05 or t > 2.5 then
        b:Destroy()
        if t <= 2.5 and opts.splat ~= false then Ink.splat(V3(p.X, 0, p.Z), s * Util.rand(1.6, 2.6), { mini = true, life = opts.life or 4, color = color }) end
        return true
      end
      b.CFrame = CFrame.new(p)
      b.Size = V3(s, s, s) * (1 + math.min(1.5, v.Magnitude / 60))
      return false
    end)
  end
end

------------------------------------------------------------------ marques de coupe
-- coupe : un trait droit qui traverse la cible (angle dans le plan de la caméra)
function Ink.cut(center, len, angle, opts)
  opts = opts or {}
  local cam = workspace.CurrentCamera
  local cf = cam and cam.CFrame or CFrame.new()
  local up = cf.UpVector * math.cos(angle) + cf.RightVector * math.sin(angle)
  local a = center + up * (len / 2)
  local b = center - up * (len / 2)
  return Ink.path({ a, b }, { width = opts.width or 1.1, life = opts.life or 0.55, core = opts.core or K.emberHot, coreScale = 0.18, strands = 3, glow = opts.glow, spacing = len / 14 }, opts.dur or 0.06)
end

-- sceau rouge (tampon) : au sol ou face caméra
function Ink.seal(pos, glyph, size, opts)
  opts = opts or {}
  local life = opts.life or 2.2
  local part, gui
  if opts.ground then
    part = Util.part({ Name = "Sceau", Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = V3(size, 0.05, size), CFrame = CFrame.new(pos.X, 0.09, pos.Z) * CFrame.Angles(0, opts.yaw or 0, 0) })
    gui = N("SurfaceGui", { Face = Enum.NormalId.Top, CanvasSize = Vector2.new(256, 256), LightInfluence = 0, Brightness = 1.2 }, part)
  else
    part = Util.part({ Name = "Sceau", Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = V3(0.2, 0.2, 0.2), CFrame = CFrame.new(pos) })
    gui = N("BillboardGui", { Size = UDim2.new(size, 0, size, 0), AlwaysOnTop = true, LightInfluence = 0, Brightness = 1.2 }, part)
  end
  local grp = N("CanvasGroup", { Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, GroupTransparency = 0 }, gui)
  local box = N("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(0.9, 0.9), BackgroundColor3 = K.red, BorderSizePixel = 0, Rotation = opts.rot or Util.rand(-6, 6) }, grp)
  N("UICorner", { CornerRadius = UDim.new(0.08, 0) }, box)
  local inner = N("Frame", { AnchorPoint = Vector2.new(0.5, 0.5), Position = UDim2.fromScale(0.5, 0.5), Size = UDim2.fromScale(0.84, 0.84), BackgroundTransparency = 1, BorderSizePixel = 0 }, box)
  N("UIStroke", { Color = K.paper, Thickness = 4, Transparency = 0.15 }, inner)
  N("UICorner", { CornerRadius = UDim.new(0.06, 0) }, inner)
  N("TextLabel", { Size = UDim2.fromScale(0.8, 0.8), Position = UDim2.fromScale(0.1, 0.06), BackgroundTransparency = 1, Text = glyph, TextScaled = true, Font = Enum.Font.SourceSansBold, TextColor3 = K.paper }, box)
  -- usure du tampon : quelques taches de papier dans l'encre rouge
  for i = 1, 6 do
    local f = N("Frame", { Position = UDim2.fromScale(Util.rand(0.05, 0.9), Util.rand(0.05, 0.9)), Size = UDim2.fromScale(Util.rand(0.02, 0.06), Util.rand(0.02, 0.05)), BackgroundColor3 = K.paper, BackgroundTransparency = 0.3, BorderSizePixel = 0 }, box)
    N("UICorner", { CornerRadius = UDim.new(0.5, 0) }, f)
  end
  -- le tampon frappe : il arrive grand puis claque à sa taille
  box.Size = UDim2.fromScale(1.6, 1.6)
  grp.GroupTransparency = 0.6
  Util.over(0.12, function(a) local s = 1.6 - 0.7 * Util.outCubic(a) box.Size = UDim2.fromScale(s, s) grp.GroupTransparency = 0.6 * (1 - a) end)
  Util.over(life * 0.35, function(a) grp.GroupTransparency = a end, function() part:Destroy() end, life * 0.65)
  return part
end

------------------------------------------------------------------ cercle (ensō), anneaux
-- ensō horizontal : un cercle ouvert peint d'un seul geste, appui au départ, poils secs à la fin
function Ink.enso(center, radius, dur, opts)
  opts = opts or {}
  local pts = {}
  local a0 = opts.a0 or Util.rand(0, 6.28)
  local span = opts.span or (math.pi * 2 * 0.9)
  local n = opts.n or 56
  for i = 0, n do
    local a = a0 + span * (i / n)
    local r = radius * (1 + 0.03 * math.sin(i * 0.7))
    pts[#pts + 1] = center + V3(math.cos(a) * r, (opts.rise or 0) * (i / n), math.sin(a) * r)
  end
  return Ink.path(pts, { width = opts.width or 3, life = opts.life or 2.4, core = opts.core, glow = opts.glow, strands = opts.strands or 5, wash = opts.wash, feibai = opts.feibai, spacing = radius * span / n,
    pressure = function(u) if u < 0.08 then return 0.6 + 5 * u end if u > 0.8 then return math.max(0.2, 1 - (u - 0.8) * 3.5) end return 1 - 0.25 * u end }, dur)
end

-- anneaux d'encre au sol qui s'élargissent (plusieurs traits circulaires décalés dans le temps)
function Ink.rings(pos, r0, r1, count, opts)
  opts = opts or {}
  for i = 1, count do
    local r = r0 + (r1 - r0) * (i - 1) / math.max(1, count - 1)
    Util.later((i - 1) * (opts.step or 0.06), function()
      Ink.enso(V3(pos.X, 0.35, pos.Z), r, 0.1, { width = (opts.width or 1.2) * Util.rand(0.45, 0.8) * (1 - 0.4 * (i - 1) / count), feibai = 0, life = opts.life or 0.7, core = opts.core, span = math.pi * 2 * Util.rand(0.75, 0.95), n = 28, strands = 2, wash = false })
    end)
  end
end

------------------------------------------------------------------ téléportation
-- disparition : implosion + éclaboussure ; apparition : anneau cyan 1 -> 19 studs en 0,14 s (recette du skill)
function Ink.vanish(pos)
  Util.flash(CFrame.new(pos), 4, 0.3, 0.12, K.ink)
  Ink.droplets(pos, 6, 22, { size = 0.8, life = 3 })
end
function Ink.appear(pos, ground)
  Util.shockRing(CFrame.new(ground.X, 0.1, ground.Z), 1, 19, 0.14, K.cyan, 18, 2)
  Util.flash(CFrame.new(pos), 0.5, 3.2, 0.12, K.cyan)
end
function Ink.streak(a, b, opts)
  opts = opts or {}
  return Ink.path({ a, b }, { width = opts.width or 0.9, life = opts.life or 0.35, strands = 3, wash = false, feibai = 1, core = opts.core, spacing = 0.6,
    pressure = function(u) return 0.3 + 0.9 * math.sin(math.pi * u) end }, opts.dur or 0.05)
end

------------------------------------------------------------------ braise
function Ink.flames(pos, power, dur)
  local h = Util.host(CFrame.new(pos), 2 + power)
  local e = Util.emitter(h, {
    Texture = Util.TEX.fire, Color = Util.csq({ { 0, K.white }, { 0.25, K.emberHot }, { 0.7, K.ember }, { 1, C(120, 20, 10) } }), LightEmission = 1,
    Shape = Enum.ParticleEmitterShape.Box, Rate = 0, Lifetime = NumberRange.new(0.4, 0.9), Speed = NumberRange.new(6, 14 + power * 3),
    EmissionDirection = Enum.NormalId.Top, SpreadAngle = Vector2.new(25, 25), Size = Util.nsq({ { 0, 1.2 + power * 0.4 }, { 1, 0.2 } }),
    Transparency = Util.nsq({ { 0, 0.1 }, { 0.7, 0.4 }, { 1, 1 } }), RotSpeed = NumberRange.new(-120, 120), Rotation = NumberRange.new(0, 360), Acceleration = V3(0, 10, 0),
  })
  e:Emit(math.floor(14 + power * 8))
  local sp = Util.emitter(h, { Texture = Util.TEX.spark, Color = Util.csq2(K.emberHot, K.ember), LightEmission = 1, Rate = 0, Lifetime = NumberRange.new(0.6, 1.4),
    Speed = NumberRange.new(10, 26), SpreadAngle = Vector2.new(70, 70), EmissionDirection = Enum.NormalId.Top, Acceleration = V3(0, -20, 0), Size = Util.nsq({ { 0, 0.4 }, { 1, 0 } }) })
  sp:Emit(math.floor(10 + power * 6))
  local l = Util.light(h, K.ember, 4 + power, 14 + power * 3)
  Util.over(dur or 0.7, function(a) l.Brightness = (4 + power) * (1 - a) * (0.8 + 0.2 * math.sin(a * 40)) end, function() Util.debris(h, 1.5) end)
end

------------------------------------------------------------------ idéogramme peint
-- 永 (« éternité ») : contient les huit traits fondamentaux de la calligraphie. Coordonnées 0..1, y vers le bas.
Ink.GLYPH_YONG = {
  { V3(0.46, 0.05, 0), V3(0.55, 0.15, 0) },
  { V3(0.24, 0.32, 0), V3(0.44, 0.30, 0), V3(0.20, 0.62, 0) },
  { V3(0.50, 0.20, 0), V3(0.51, 0.55, 0), V3(0.50, 0.90, 0), V3(0.40, 0.83, 0) },
  { V3(0.80, 0.28, 0), V3(0.58, 0.46, 0) },
  { V3(0.58, 0.46, 0), V3(0.72, 0.66, 0), V3(0.92, 0.88, 0) },
}
-- peint un idéogramme dans le plan de cf (face caméra), trait après trait ; onTip(pos) suit le pinceau
function Ink.paint(glyph, cf, size, dur, opts, onTip, onDone)
  opts = opts or {}
  local per = dur / #glyph
  local strokes = {}
  local function map(v) return (cf * CFrame.new((v.X - 0.5) * size, (0.5 - v.Y) * size, 0)).Position end
  for i, st in ipairs(glyph) do
    Util.later((i - 1) * per, function()
      local pts = {}
      for _, v in ipairs(st) do pts[#pts + 1] = map(v) end
      strokes[i] = Ink.path(pts, { width = opts.width or size * 0.1, life = opts.life or 3, strands = opts.strands or 3, core = opts.core, glow = opts.glow, spacing = size / 36 }, per * 0.85, onTip)
      -- l'encre coule : quelques gouttes tombent du trait
      Util.later(per * 0.6, function() Ink.droplets(pts[#pts], 2, 4, { size = 0.9, dir = V3(0, -1, 0), life = 4 }) end)
    end)
  end
  if onDone then Util.later(dur, onDone) end
  return strokes, map
end

------------------------------------------------------------------ dragon d'encre
-- pathFn(u) -> position (u = 0..1) ; la tête suit le chemin, le corps est un trait épais qui s'effile derrière
function Ink.dragon(pathFn, dur, opts)
  opts = opts or {}
  local sc = opts.scale or 1
  local folder = N("Folder", { Name = "Dragon" }, Util.fxRoot())
  local parts = {}
  local function piece(size, off, color, mat, class)
    local p = N(class or "Part", { Size = size * sc, Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false,
      Material = mat or Enum.Material.SmoothPlastic, Color = color }, folder)
    parts[#parts + 1] = { p = p, off = CFrame.new(off.Position * sc) * (off - off.Position) }
  end
  local SP, NE = Enum.Material.SmoothPlastic, Enum.Material.Neon
  piece(V3(2.2, 1.6, 2.6), CFrame.new(0, 0, 0), K.ink, SP)
  piece(V3(1.5, 1.0, 1.9), CFrame.new(0, -0.15, -2.0), K.ink, SP)
  piece(V3(1.3, 0.4, 1.9), CFrame.new(0, -0.85, -1.7) * CFrame.Angles(math.rad(14), 0, 0), K.ink2, SP)
  piece(V3(0.5, 0.26, 0.2), CFrame.new(0.62, 0.25, -1.05), K.ember, NE)
  piece(V3(0.5, 0.26, 0.2), CFrame.new(-0.62, 0.25, -1.05), K.ember, NE)
  for _, s in ipairs({ 1, -1 }) do
    piece(V3(0.32, 0.32, 2.6), CFrame.new(0.65 * s, 0.9, 1.3) * CFrame.Angles(math.rad(28), math.rad(14 * s), 0), K.gold, NE)
    piece(V3(0.12, 0.12, 2.4), CFrame.new(0.7 * s, -0.4, -2.6) * CFrame.Angles(math.rad(-10), math.rad(-40 * s), 0), K.ember, NE)
  end
  for i = 1, 4 do piece(V3(0.4, 1.3, 1.0), CFrame.new(0, 1.0, 0.2 + i * 0.55) * CFrame.Angles(math.rad(-30), 0, 0), K.ink2, SP, "WedgePart") end
  local body = Ink.stroke({ width = 3.6 * sc, life = opts.life or 0.9, core = K.ember, coreScale = 0.12, glow = opts.glow, strands = 4 })
  local swirl = Ink.stroke({ width = 0.5 * sc, life = (opts.life or 0.9) * 0.8, color = K.ember, wash = false, strands = 0, core = K.emberHot, coreScale = 0.5 })
  local last = pathFn(0)
  local t = 0
  Util.every(function(dt)
    t = t + dt
    local u = math.min(1, t / dur)
    local p = pathFn(u)
    local v = p - last
    if v.Magnitude > 0.01 then
      local cf = CFrame.lookAt(p, p + v)
      for _, it in ipairs(parts) do it.p.CFrame = cf * it.off end
      local w = 1 - 0.5 * u
      body:add(p - v.Unit * 1.2 * sc, w)
      local side = cf.RightVector * math.cos(t * 14) + cf.UpVector * math.sin(t * 14)
      swirl:add(p - v.Unit * 1.5 * sc + side * 1.4 * sc, w)
    end
    last = p
    if u >= 1 then
      body:finish(6)
      swirl:finish(4)
      folder:Destroy()
      if opts.onDone then Util.safe(opts.onDone, p) end
      return true
    end
    return false
  end)
end

return Ink
