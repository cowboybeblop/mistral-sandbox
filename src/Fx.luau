-- Fx : effets de combat (impacts, croissants, ondes, fissures, débris, rayon d'ultime, charge).
-- Principes appliqués (vfx-principes.md) : un flash qui est la plus grande chose à l'écran à t=0 ; le reste à +0,03 s et plus,
-- décalé ; fond d'encre sombre derrière la couleur ; le blanc est une forme FINE ; l'intensité ne fait que descendre ;
-- chaque palier du combo est plus grand, plus vif et visiblement différent.
local Util = require(script.Parent.Util)
local Seal = require(script.Parent.Seal)
local N = Util.N

local Fx = {}
Fx.onShake = nil   -- fonction(force, durée) branchée par la caméra
Fx.onFlash = nil   -- fonction(couleur, durée, force) branchée par l'UI
Fx.onFov = nil     -- fonction(delta, durée)

local V3 = Vector3.new

-- rafale d'un ParticleEmitter jetable
function Fx.puff(pos, props, count, life)
  local host = Util.host(CFrame.new(pos), 0.2)
  local e = Util.emitter(host, props)
  e.Rate = 0
  e:Emit(count)
  Util.debris(host, (life or 1.5) + 0.5)
  return host
end

-- étoile d'impact : 4 aiguilles fines qui se croisent
local function star(pos, color, len, life, thick, delay)
  local roll = Util.rand(0, math.pi)
  local lookAt = CFrame.new(pos) * CFrame.Angles(Util.rand(0, 6), Util.rand(0, 6), roll)
  local bars = {}
  for i = 1, 3 do
    bars[i] = Util.part({ Size = V3(thick, thick, len), CFrame = lookAt * CFrame.Angles(0, 0, (i - 1) * math.pi / 3), Color = color, Transparency = 1 })
  end
  Util.over(life, function(a)
    local s = 1 - a * 0.5
    for _, b in ipairs(bars) do
      local th = math.max(0.03, thick * (1 - a))
      b.Size = V3(th, th, len * (0.4 + 1.2 * Util.outCubic(a)) * s)
      b.Transparency = a < 0.05 and 1 or Util.inQuad(a)
    end
  end, function() for _, b in ipairs(bars) do b:Destroy() end end, delay)
end

-- impact : power 1..5
function Fx.impact(pos, pal, power, dir)
  local pw = power or 1
  -- 0 : flash (la plus grande chose à l'écran), fond d'encre, boule chaude
  local ink = Util.ball(CFrame.new(pos), 1.2 * pw + 1, pal.d, 0.1)
  Util.over(0.22, function(a) local s = (1.2 * pw + 1) * (1 + a * 1.4) ink.Size = V3(s, s, s) ink.Transparency = 0.1 + a * 0.9 end, function() ink:Destroy() end)
  Util.flash(CFrame.new(pos), 1.5 + pw * 1.6, 0.5, 0.16, pal.w)
  Util.flash(CFrame.new(pos), 1 + pw * 1.0, 3 + pw * 2.4, 0.28, pal.p, 0.03)
  -- +0,03 s : étoiles (couleur + blanc fin)
  star(pos, pal.p, 3.5 + pw * 1.8, 0.22, 0.5, 0.02)
  star(pos, pal.w, 2.6 + pw * 1.2, 0.16, 0.2, 0.02)
  -- +0,05 s : anneau et étincelles
  Util.shockRing(CFrame.new(pos) * CFrame.Angles(Util.rand(0.4, 1.3), Util.rand(0, 6), 0), 1, 5 + pw * 3.2, 0.3, pal.p, 22 + pw * 3, 1, 0.05)
  Fx.puff(pos, {
    Texture = Util.TEX.spark, Color = Util.csq({ { 0, pal.w }, { 0.4, pal.p }, { 1, pal.s } }), Orientation = Enum.ParticleOrientation.VelocityParallel,
    Speed = NumberRange.new(18, 48 + pw * 8), Drag = 4, SpreadAngle = Vector2.new(180, 180), Lifetime = NumberRange.new(0.22, 0.5),
    Size = Util.nsq({ { 0, 1.2 + pw * 0.3 }, { 1, 0 } }), Squash = Util.nsq({ { 0, -0.6 }, { 1, -0.6 } }), Rotation = NumberRange.new(-90, -90),
    Transparency = Util.nsq({ { 0, 0 }, { 0.7, 0.3 }, { 1, 1 } }), Brightness = 3,
  }, 10 + pw * 6, 0.7)
  Fx.puff(pos, {
    Texture = Util.TEX.smoke, Color = Util.csq2(Color3.fromRGB(120, 112, 128), Color3.fromRGB(90, 84, 100)), LightEmission = 0, LightInfluence = 0.6,
    Speed = NumberRange.new(3, 9), Drag = 3, SpreadAngle = Vector2.new(180, 180), Lifetime = NumberRange.new(0.5, 1.0),
    Size = Util.nsq({ { 0, 1.5 }, { 1, 4 + pw } }), Transparency = Util.nsq({ { 0, 0.6 }, { 1, 1 } }),
  }, 3 + pw * 2, 1.2)
  -- lumière brève
  local host = Util.host(CFrame.new(pos), 0.2)
  local l = Util.light(host, pal.p, 3 + pw * 1.5, 10 + pw * 4)
  Util.over(0.45, function(a) l.Brightness = (3 + pw * 1.5) * (1 - a) end, function() host:Destroy() end)
  if Fx.onShake then Fx.onShake(0.25 + pw * 0.22, 0.12 + pw * 0.03) end
end

-- croissant de slash : un Trail balayé par une pièce qui tourne (pas de mesh)
-- cf : repère du pivot ; axe de balayage = Y local ; rayon r, largeur w ; angles en radians
function Fx.slash(cf, r, w, a0, a1, dur, pal, life)
  local host = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = V3(0.2, 0.2, 0.2), CFrame = cf * CFrame.Angles(0, a0, 0) })
  local function trail(c1, c2, width, lifetime, le, bright)
    local a0 = Util.attachment(host, V3(0, 0, -(r - width / 2)))
    local a1 = Util.attachment(host, V3(0, 0, -(r + width / 2)))
    return N("Trail", { Attachment0 = a0, Attachment1 = a1, Lifetime = lifetime, Enabled = false, Color = Util.csq2(c1, c2), LightEmission = le, Brightness = bright, FaceCamera = false,
      Transparency = Util.nsq({ { 0, 0.05 }, { 0.5, 0.35 }, { 1, 1 } }), MinLength = 0.01 }, host)
  end
  local t1 = trail(pal.d, pal.d, w * 1.25, life * 1.15, 0, 1)            -- fond d'encre
  local t2 = trail(pal.p, pal.s, w, life, 0.8, 3)                         -- corps
  local t3 = trail(pal.w, pal.a, w * 0.3, life * 0.8, 1, 6)               -- cœur fin
  local first = true
  Util.over(dur, function(a)
    host.CFrame = cf * CFrame.Angles(0, Util.lerp(a0, a1, Util.outQuad(a)), 0)
    if first then t1.Enabled = true t2.Enabled = true t3.Enabled = true first = false end
  end, function()
    t1.Enabled = false t2.Enabled = false t3.Enabled = false
    Util.debris(host, life + 0.4)
  end)
end

-- poussière
function Fx.dust(pos, n, size, spread)
  Fx.puff(pos + V3(0, 0.4, 0), {
    Texture = Util.TEX.smoke, Color = Util.csq2(Color3.fromRGB(150, 140, 160), Color3.fromRGB(96, 90, 108)), LightEmission = 0, LightInfluence = 0.7,
    Speed = NumberRange.new(spread * 0.4, spread), Drag = 3, SpreadAngle = Vector2.new(90, 90), EmissionDirection = Enum.NormalId.Top,
    Lifetime = NumberRange.new(0.8, 1.6), Size = Util.nsq({ { 0, size * 0.4 }, { 1, size } }), Transparency = Util.nsq({ { 0, 0.45 }, { 0.5, 0.7 }, { 1, 1 } }),
    Rotation = NumberRange.new(-180, 180), RotSpeed = NumberRange.new(-40, 40),
  }, n, 2)
end

-- fissures rayonnantes au sol : encre dessous, couleur dessus, extinction lente
function Fx.cracks(pos, pal, radius, n, life)
  local made = {}
  for i = 1, n do
    local a = (i / n) * math.pi * 2 + Util.rand(-0.2, 0.2)
    local p0 = V3(pos.X, pos.Y + 0.06, pos.Z)
    local len = radius * Util.rand(0.6, 1.0)
    local segs = 4
    local cur = p0
    for s = 1, segs do
      local dir = V3(math.cos(a + Util.rand(-0.35, 0.35)), 0, math.sin(a + Util.rand(-0.35, 0.35)))
      local nxt = cur + dir * (len / segs)
      local w = (1 - s / (segs + 1)) * 0.7 + 0.15
      local ink = Util.segment(cur, nxt, w * 2.0, pal.d, 0.1)
      local glow = Util.segment(cur + V3(0, 0.03, 0), nxt + V3(0, 0.03, 0), w, pal.p, 0)
      if ink then made[#made + 1] = { ink, 0.1 } end
      if glow then made[#made + 1] = { glow, 0 } end
      cur = nxt
    end
  end
  Util.over(life or 1.6, function(a)
    for _, m in ipairs(made) do
      local f = (a < 0.3) and 0 or ((a - 0.3) / 0.7)
      m[1].Transparency = Util.fade(m[2], 1 - f)
    end
  end, function() for _, m in ipairs(made) do m[1]:Destroy() end end)
end

-- débris balistiques
function Fx.debris(pos, pal, n, power)
  local chunks = {}
  for i = 1, n do
    local s = Util.rand(0.35, 1.2)
    local a = Util.rand(0, math.pi * 2)
    local sp = Util.rand(8, 22) * (0.6 + power * 0.18)
    chunks[i] = {
      p = Util.part({ Size = V3(s, s * Util.rand(0.5, 1), s * Util.rand(0.6, 1.1)), CFrame = CFrame.new(pos + V3(0, 0.6, 0)), Color = Color3.fromRGB(46, 42, 56), Material = Enum.Material.Slate }),
      v = V3(math.cos(a) * sp, Util.rand(14, 34) * (0.6 + power * 0.15), math.sin(a) * sp),
      pos = pos + V3(Util.rand(-1, 1), 0.6, Util.rand(-1, 1)), rot = V3(Util.rand(-6, 6), Util.rand(-6, 6), Util.rand(-6, 6)), ang = V3(0, 0, 0), bounced = false,
    }
    -- liseré de la couleur de l'aura (arête chaude des éclats)
    chunks[i].p.Color = (i % 3 == 0) and pal.p or Color3.fromRGB(46, 42, 56)
    if i % 3 == 0 then chunks[i].p.Material = Enum.Material.Neon end
  end
  local t = 0
  Util.every(function(dt)
    t = t + dt
    for _, c in ipairs(chunks) do
      c.v = c.v - V3(0, 78 * dt, 0)
      c.pos = c.pos + c.v * dt
      if c.pos.Y < pos.Y + 0.2 then
        c.pos = V3(c.pos.X, pos.Y + 0.2, c.pos.Z)
        if not c.bounced then c.v = V3(c.v.X * 0.5, -c.v.Y * 0.35, c.v.Z * 0.5) c.bounced = true else c.v = V3(0, 0, 0) c.rot = V3(0, 0, 0) end
      end
      c.ang = c.ang + c.rot * dt
      c.p.CFrame = CFrame.new(c.pos) * CFrame.Angles(c.ang.X, c.ang.Y, c.ang.Z)
      if t > 1.1 then c.p.Transparency = math.clamp((t - 1.1) / 0.5, 0, 1) end
    end
    if t > 1.6 then
      for _, c in ipairs(chunks) do c.p:Destroy() end
      return true
    end
    return false
  end)
end

-- onde de choc complète : anneaux + poussière en couronne
function Fx.shockwave(pos, pal, radius)
  local cf = CFrame.new(pos.X, pos.Y + 0.1, pos.Z)
  Util.shockRing(cf, 2, radius * 2, 0.55, pal.p, 30, 2)
  Util.shockRing(cf, 1, radius * 1.5, 0.45, pal.w, 12, 1, 0.04)
  Util.shockRing(cf, 2, radius * 2.4, 0.8, pal.s, 44, 3, 0.09)
  Fx.dust(pos, 26, 7, radius * 1.1)
end

-- colonne de lumière qui part de l'impact
function Fx.pillar(pos, pal, height, width)
  local col = Util.part({ Shape = Enum.PartType.Cylinder, Size = V3(height, width, width), CFrame = CFrame.new(pos.X, pos.Y + height / 2, pos.Z) * CFrame.Angles(0, 0, math.pi / 2), Color = pal.p, Transparency = 0.3 })
  local core = Util.part({ Shape = Enum.PartType.Cylinder, Size = V3(height, width * 0.4, width * 0.4), CFrame = col.CFrame, Color = pal.w, Transparency = 0.1 })
  Util.over(0.7, function(a)
    local k = 1 - Util.outCubic(a)
    col.Size = V3(height * (1 + a * 0.4), width * (0.3 + 0.7 * k), width * (0.3 + 0.7 * k))
    local cw = math.max(0.05, width * 0.4 * k)
    core.Size = V3(height * (1 + a * 0.4), cw, cw)
    col.Transparency = 0.3 + a * 0.7
    core.Transparency = 0.1 + a * 0.9
    col.CFrame = CFrame.new(pos.X, pos.Y + col.Size.X / 2, pos.Z) * CFrame.Angles(0, 0, math.pi / 2)
    core.CFrame = col.CFrame
  end, function() col:Destroy() core:Destroy() end)
end

-- signature de chaque aura sur l'impact
function Fx.flavor(id, pos, pal, power)
  if id == "solaire" then
    Fx.puff(pos, { Texture = Util.TEX.spark, Color = Util.csq2(pal.a, pal.s), Speed = NumberRange.new(6, 16), Acceleration = V3(0, 10, 0), Drag = 1.5, SpreadAngle = Vector2.new(60, 60), EmissionDirection = Enum.NormalId.Top,
      Lifetime = NumberRange.new(0.8, 1.5), Size = Util.nsq({ { 0, 0.7 }, { 1, 0 } }) }, 12 + power * 4, 1.6)
  elseif id == "eclipse" then
    local b = Util.ball(CFrame.new(pos), 0.2, pal.d, 0)
    Util.over(0.3, function(a) local s = 0.2 + 5 * math.sin(a * math.pi) b.Size = V3(s, s, s) end, function() b:Destroy() end)
    for i = 1, 2 do Util.bolt(pos, pos + V3(Util.rand(-4, 4), Util.rand(-2, 4), Util.rand(-4, 4)), 5, 0.8, 0.16, pal.p, 0.14) end
  elseif id == "foudre" then
    for i = 1, 3 + power do Util.bolt(pos, pos + V3(Util.rand(-5, 5), Util.rand(-1, 5), Util.rand(-5, 5)), 6, 1.0, 0.18, Util.chance(0.4) and pal.a or pal.p, 0.14) end
  elseif id == "abysse" then
    Fx.puff(pos, { Texture = Util.TEX.glow, Color = Util.csq2(pal.a, pal.p), LightEmission = 0.5, Speed = NumberRange.new(8, 18), Acceleration = V3(0, -30, 0), SpreadAngle = Vector2.new(70, 70), EmissionDirection = Enum.NormalId.Top,
      Lifetime = NumberRange.new(0.5, 0.9), Size = Util.nsq({ { 0, 0.5 }, { 1, 0.15 } }) }, 14 + power * 4, 1.2)
  elseif id == "sylve" then
    for i = 1, 5 + power * 2 do
      local leaf = Util.part({ Size = V3(0.7, 0.07, 0.36), CFrame = CFrame.new(pos), Color = Util.chance(0.5) and pal.p or pal.s, Material = Enum.Material.SmoothPlastic })
      local v = V3(Util.rand(-8, 8), Util.rand(6, 14), Util.rand(-8, 8))
      local p0 = pos
      local rx, rz = Util.rand(-8, 8), Util.rand(-8, 8)
      Util.over(1.1, function(a)
        local t = a * 1.1
        leaf.CFrame = CFrame.new(p0 + v * t - V3(0, 9 * t * t, 0)) * CFrame.Angles(rx * t, 0, rz * t)
        leaf.Transparency = Util.inCubic(a)
      end, function() leaf:Destroy() end)
    end
  elseif id == "chronos" then
    local s = Seal.build({ diameter = 5 + power, vertical = true, colors = { pal.p, pal.s, pal.a }, canvas = 512, brightness = 4, tr = 0, groups = { { spin = 0, elements = { { t = "ring", r = 0.48, w = 10, c = 1 }, { t = "ticks", n = 12, r0 = 0.38, r1 = 0.47, w = 8, c = 2 }, { t = "hand", len = 0.3, w = 10, c = 2, name = "h" } } } } })
    local cam = workspace.CurrentCamera.CFrame.Position
    Util.over(0.45, function(a)
      s.part.CFrame = CFrame.lookAt(pos, cam)
      s.refs.h.Rotation = a * 360
      s.group.GroupTransparency = a * a
    end, function() s.part:Destroy() end)
  end
end

------------------------------------------------------------------ rayon de l'ultime
-- origine : position de départ, dir : direction (unitaire). Renvoie le point d'arrivée.
function Fx.nova(origin, dir, pal, opts)
  opts = opts or {}
  local L = opts.length or 130
  local hold = opts.hold or 1.4
  local up = V3(0, 1, 0)
  local base = CFrame.lookAt(origin, origin + dir) * CFrame.Angles(0, math.pi / 2, 0)
  local function layer(radius, color, tr, mat)
    local p = Util.part({ Shape = Enum.PartType.Cylinder, Size = V3(1, radius * 2, radius * 2), CFrame = base, Color = color, Transparency = tr, Material = mat or Enum.Material.Neon })
    return p
  end
  local outer = layer(6.5, pal.s, 0.7)
  local mid = layer(4.0, pal.p, 0.3)
  local core = layer(1.7, pal.w, 0.0)
  local ink = layer(7.6, pal.d, 0.45, Enum.Material.SmoothPlastic)
  local host = Util.host(CFrame.new(origin), 0.2)
  local light = Util.light(host, pal.p, 5, 50)
  local total = 0.3 + hold + 0.4
  Fx.flash(origin, pal)
  local sx, sy = 0, 0
  Util.over(total, function(a)
    local t = a * total
    local grow = math.clamp(t / 0.25, 0, 1)
    local shrink = 1 - math.clamp((t - 0.3 - hold) / 0.4, 0, 1)
    local k = Util.outBack(grow) * shrink
    local len = L * Util.outCubic(grow)
    local pulse = 1 + 0.07 * math.sin(t * 38) + 0.05 * math.sin(t * 61)
    local function set(p, r, tr)
      local rr = math.max(0.05, r * k * pulse)
      p.Size = V3(math.max(0.1, len), rr * 2, rr * 2)
      p.CFrame = base * CFrame.new(len / 2, 0, 0)
      p.Transparency = tr
    end
    -- le repère de base a son axe X le long de dir : on décale vers l'avant le long de -X local
    set(outer, 6.5, 0.7 + (1 - shrink) * 0.3)
    set(mid, 4.0, 0.3 + (1 - shrink) * 0.7)
    set(core, 1.7, (1 - shrink) * 1)
    set(ink, 7.6, 0.45 + (1 - shrink) * 0.55)
    light.Brightness = 5 * k
  end, function() outer:Destroy() mid:Destroy() core:Destroy() ink:Destroy() host:Destroy() end)
  -- anneaux propulsés le long du rayon
  local rings = 0
  Util.over(0.3 + hold, function(a)
    local t = a * (0.3 + hold)
    local want = math.floor(t / 0.09)
    while rings < want do
      rings = rings + 1
      local right = dir:Cross(up)
      if right.Magnitude < 0.01 then right = V3(1, 0, 0) end
      right = right.Unit
      local part = Util.part({ Transparency = 1, Material = Enum.Material.SmoothPlastic, Size = V3(9, 0.1, 9) })
      local sgs = {}
      for _, f in ipairs({ Enum.NormalId.Top, Enum.NormalId.Bottom }) do
        local sg, fr, st = Util.ringGui(part, rings % 2 == 0 and pal.w or pal.p, 18, f, 512)
        sgs[#sgs + 1] = st
      end
      Util.over(0.55, function(b)
        local d = Util.lerp(8, 20, b)
        part.Size = V3(d, 0.1, d)
        part.CFrame = CFrame.fromMatrix(origin + dir * (b * L * 0.9), right, dir)
        for _, st in ipairs(sgs) do st.Transparency = b * b end
      end, function() part:Destroy() end)
    end
  end)
  -- onde de choc qui court sur le sol sous le rayon
  for i = 1, 8 do
    local d = (i / 8) * L * 0.9
    local gp = origin + dir * d
    Util.later(i * 0.035, function()
      Util.shockRing(CFrame.new(gp.X, origin.Y - 2.8, gp.Z), 3, 22, 0.5, pal.p, 20, 2)
      Fx.dust(V3(gp.X, origin.Y - 3, gp.Z), 8, 6, 14)
    end)
  end
  -- explosion finale au bout
  local far = origin + dir * (L * 0.88)
  local ground = V3(far.X, origin.Y - 3, far.Z)
  Util.later(0.28, function()
    Fx.shockwave(ground, pal, 30)
    Fx.cracks(ground, pal, 26, 14, 2.4)
    Fx.debris(ground, pal, 34, 4)
    Fx.pillar(ground, pal, 90, 14)
    Util.flash(CFrame.new(far.X, origin.Y, far.Z), 4, 44, 0.8, pal.w)
    Util.flash(CFrame.new(far.X, origin.Y, far.Z), 3, 60, 1.0, pal.p, 0.05)
    if Fx.onShake then Fx.onShake(1.6, 0.6) end
  end)
  return far
end

function Fx.flash(pos, pal)
  Util.flash(CFrame.new(pos), 3, 26, 0.35, pal.w)
  for i = 1, 3 do Util.shockRing(CFrame.new(pos) * CFrame.Angles(math.pi / 2, 0, 0), 2, 16 + i * 6, 0.45, pal.p, 20, 2, i * 0.05) end
end

------------------------------------------------------------------ charge de l'ultime
-- renvoie un objet {stop(pop)} ; la charge converge vers la poitrine, un sceau grandit au sol, une sphère d'énergie se forme.
function Fx.charge(rig, pal)
  local h = { alive = true }
  local folder = N("Folder", { Name = "Charge" }, Util.fxRoot())
  local ground = rig.cf.Position
  local seal = Seal.build({ diameter = 30, colors = { pal.p, pal.s, pal.a }, canvas = 1024, brightness = 4, tr = 0.1, groups = {
    { spin = 0.6, elements = { { t = "ring", r = 0.49, w = 10, c = 1 }, { t = "poly", n = 8, m = 3, r = 0.44, w = 6, c = 2 }, { t = "ticks", n = 48, r0 = 0.45, r1 = 0.485, w = 4, c = 3 } } },
    { spin = -1.0, elements = { { t = "ring", r = 0.3, w = 8, c = 1 }, { t = "poly", n = 6, m = 2, r = 0.28, w = 6, c = 2 }, { t = "dots", n = 6, r = 0.3, d = 20, c = 3 } } },
  } }, folder)
  local orb = Util.ball(CFrame.new(rig:center()), 0.5, pal.w, 0, folder)
  local shell = Util.ball(CFrame.new(rig:center()), 1, pal.p, 0.5, folder)
  local shell2 = Util.ball(CFrame.new(rig:center()), 1.4, pal.s, 0.75, folder)
  local host = Util.host(CFrame.new(rig:center()), 36, folder)
  Util.emitter(host, {
    Texture = Util.TEX.spark, Color = Util.csq2(pal.p, pal.a), Shape = Enum.ParticleEmitterShape.Sphere, ShapeInOut = Enum.ParticleEmitterShapeInOut.Inward, ShapeStyle = Enum.ParticleEmitterShapeStyle.Surface,
    Speed = NumberRange.new(16, 24), Lifetime = NumberRange.new(0.8, 1.1), Rate = 70, Size = Util.nsq({ { 0, 0 }, { 0.2, 0.7 }, { 1, 0.1 } }),
    Transparency = Util.nsq({ { 0, 1 }, { 0.2, 0.1 }, { 0.9, 0.3 }, { 1, 1 } }), Brightness = 2,
  })
  local light = Util.light(host, pal.p, 0, 40)
  local pil = {}
  for i = 1, 6 do
    local lo = Util.host(CFrame.new(0, 0, 0), 0.2, folder)
    local hi = Util.host(CFrame.new(0, 0, 0), 0.2, folder)
    local b = N("Beam", { Attachment0 = Util.attachment(lo), Attachment1 = Util.attachment(hi), Width0 = 0, Width1 = 0, FaceCamera = true, Segments = 1, LightEmission = 1, LightInfluence = 0, Brightness = 2,
      Color = Util.csq2(pal.p, pal.a), Transparency = Util.nsq({ { 0, 0.15 }, { 0.5, 0.7 }, { 1, 1 } }) }, lo)
    pil[i] = { lo = lo, hi = hi, b = b, ang = (i / 6) * math.pi * 2 }
  end
  local t0 = os.clock()
  local upd = Util.every(function(dt)
    if not h.alive then return true end
    local t = os.clock() - t0
    local g = Util.clamp01(t / 1.6)
    seal.part.CFrame = CFrame.new(ground.X, ground.Y + 0.1, ground.Z)
    seal.update(t)
    seal.group.GroupTransparency = Util.fade(0.1, Util.smooth(t / 0.6))
    local c = rig:center() + rig.cf.LookVector * 1.6 + V3(0, 0.4, 0)
    local s = 0.5 + 5.5 * Util.smooth(g) + 0.25 * math.sin(t * 30) * g
    orb.Size = V3(s, s, s) orb.CFrame = CFrame.new(c)
    shell.Size = V3(s * 1.6, s * 1.6, s * 1.6) shell.CFrame = CFrame.new(c)
    shell2.Size = V3(s * 2.3, s * 2.3, s * 2.3) shell2.CFrame = CFrame.new(c)
    host.CFrame = CFrame.new(c)
    light.Brightness = 6 * g
    for _, p in ipairs(pil) do
      local a = p.ang + t * 0.6
      local r = 12 + 6 * (1 - g)
      local pos = ground + V3(math.cos(a) * r, 0, math.sin(a) * r)
      p.lo.CFrame = CFrame.new(pos)
      p.hi.CFrame = CFrame.new(pos + V3(0, 30, 0))
      p.b.Width0 = 2.4 * g
      p.b.Width1 = 1.2 * g
    end
    return false
  end)
  function h.stop(pop)
    if not h.alive then return end
    h.alive = false
    Util.stop(upd)
    local c = orb.Position
    folder:Destroy()
    if pop then
      Util.flash(CFrame.new(c), 6, 2, 0.15, pal.w)
    end
  end
  return h
end

-- anneau d'onde posé au sol (pos au niveau du sol, diamètre final d)
function Fx.shockRingGround(pos, pal, d)
  Util.shockRing(CFrame.new(pos.X, 0.12, pos.Z), 2, d, 0.4, pal.p, 20, 2)
  Util.shockRing(CFrame.new(pos.X, 0.14, pos.Z), 1, d * 0.6, 0.3, pal.w, 8, 1, 0.04)
end

return Fx
