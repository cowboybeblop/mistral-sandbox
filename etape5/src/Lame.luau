-- Lame : le combattant jouable à l'arme blanche (épée ou dagues), même contrôleur pour les deux. Machine à états :
-- free / attack / dodge. Tout coup, compétence comprise, est une ligne de Kits.STEP jouée par startStep.
-- Principe de l'étape 3 repris : LA TRAÎNÉE SUIT LA LAME. Au marqueur TrailOn on échantillonne le clip (60 Hz) avec la même FK + IK que le
-- corps ; le ruban suit la POINTE, et la détection de touche utilise la LAME entière (garde -> pointe) à chaque échantillon.
-- Ce qui fait la qualité d'un coup de base : anticipation courte -> départ sec -> ARRÊT SUR IMAGE au contact -> réaction de la cible propre
-- au coup -> trait fin très bref -> retour en garde fluide. Les armes ajoutent la MOBILITÉ : on ferme la distance dans le coup, on traverse.
local Util = require(script.Parent.Util)
local Rig = require(script.Parent.Rig)
local Anim = require(script.Parent.Anim)
local Fx = require(script.Parent.Fx)
local Kits = require(script.Parent.Kits)
local V3 = Vector3.new
local DUST = Fx.COL.dust

local H = {}
H.__index = H

local ARENA = 62
local SLOW_T, SLOW_K = 0.25, 0.3
local REACH = 4.6
local PLANT_T = 6

local function flat(v) return V3(v.X, 0, v.Z) end
local function yawOf(d) return math.atan2(-d.X, -d.Z) end
local function angDiff(a, b) return ((b - a + math.pi) % (math.pi * 2)) - math.pi end
local function segClosest(p, a, b)
  local ab = b - a
  local l2 = ab:Dot(ab)
  if l2 < 1e-6 then return a end
  return a + ab * math.clamp((p - a):Dot(ab) / l2, 0, 1)
end
local function segDist(p, a, b) return (p - segClosest(p, a, b)).Magnitude end

------------------------------------------------------------------ construction
function H.new(env, kitId)
  local kit = Kits[kitId]
  local self = setmetatable({}, H)
  self.env, self.kit = env, kit
  self.rig = Rig.build({ name = "Heros", kind = kit.rig })
  self.player = Anim.newPlayer(self.rig, kit.rig)
  self.pos = V3(0, 0, 16)
  self.yaw = 0
  self.vel = V3(0, 0, 0)
  self.h = 0
  self.state = "free"
  self.combo, self.expire, self.hits = 0, 0, 0
  self.window, self.buffer = false, false
  self.moveD, self.moveK = 0, 1
  self.phase, self.moveBlend = 0, 0
  self.cd = {}
  for key in pairs(kit.cd) do self.cd[key] = 0 end
  self.slowDelay, self.slowT = 0, 0
  self.t = 0
  self.rig:setGround(self.pos, self.yaw)
  self.rig:applyPose(Anim.idlePose(0, kit.rig), true)
  self.rig:resetChains()
  return self
end

function H:destroy()
  self:endSweep()
  self:unplant()
  self.rig:destroy()
end

function H:forward() return V3(-math.sin(self.yaw), 0, -math.cos(self.yaw)) end
function H:right() return V3(math.cos(self.yaw), 0, -math.sin(self.yaw)) end
function H:ground() return V3(self.pos.X, 0, self.pos.Z) end

function H:nearest(maxDist, from)
  local best, bd = nil, maxDist
  from = from or self.pos
  for _, d in ipairs(self.env.dummies) do
    local dist = flat(d.pos - from).Magnitude
    if dist < bd then best, bd = d, dist end
  end
  return best, bd
end
-- ciblage doux : se tourne vers la cible la plus proche à portée (pas de verrou)
function H:aim(maxDist)
  local t, dist = self:nearest(maxDist or 12)
  if t then
    local d = flat(t.pos - self.pos)
    if d.Magnitude > 0.1 then self.yaw = yawOf(d) end
  end
  return t, dist
end

------------------------------------------------------------------ la traînée suit la lame
function H:endSweep()
  if self.sweep then self:emitSweep(true) end
  self.sweep = nil
end

function H:startSweep(clip, t0, opts)
  opts = opts or {}
  self:endSweep()
  -- fin du trait : le premier TrailOff APRÈS ce TrailOn (un clip peut contenir plusieurs coups, chacun son trait)
  local t1 = t0 + 0.15
  local best = 1e9
  for _, m in ipairs(clip.markers) do
    if m[2] == "TrailOff" and m[1] > t0 + 1e-6 and m[1] < best then best = m[1] end
  end
  if best < 1e9 then t1 = best end
  local sides = clip.hands or { 1 }
  local dt = clip.sdt or (1 / 60)
  local samples = {}
  local ts = t0
  while ts <= t1 + 1e-6 do
    local pose = Anim.sample(clip, ts)
    local world, shift = self.rig:solve(pose)
    local smp = { ts = ts }
    for _, s in ipairs(sides) do
      local g, tip = self.rig:bladeFor(world, shift, pose.Lift or 0, s)
      smp[s] = { g, tip }
    end
    samples[#samples + 1] = smp
    ts = ts + dt
  end
  local strokes = {}
  for _, s in ipairs(sides) do
    strokes[s] = Fx.trail({ width = opts.width or 0.8, life = opts.life or 0.2, filaments = opts.filaments or 2, color = opts.color or self.kit.col.main, core = self.kit.col.white })
  end
  self.sweep = { clip = clip, t1 = t1, samples = samples, idx = 1, sides = sides, strokes = strokes, blades = {}, hitFrom = 1, last = {} }
end

-- pose les points de la traînée jusqu'au temps courant du clip (repère du personnage -> monde)
function H:emitSweep(force)
  local s = self.sweep
  if not s then return end
  local now = self.player:progress()
  local n = #s.samples
  while s.idx <= n and (force or s.samples[s.idx].ts <= now + 1e-4) do
    local smp = s.samples[s.idx]
    -- les points sont posés à l'instant où le clip les atteint : la racine courante est la bonne (à une image près)
    local base = CFrame.new(self.pos) * CFrame.Angles(0, self.yaw, 0) * CFrame.new(0, self.h, 0)
    local u = (s.idx - 1) / math.max(1, n - 1)
    local press = 0.3 + 0.9 * math.sin(math.pi * math.clamp(u, 0.05, 0.95)) ^ 0.6
    for _, side in ipairs(s.sides) do
      local g, tip = base * smp[side][1], base * smp[side][2]
      s.strokes[side]:add(tip, press)
      local travel = s.last[side] and (tip - s.last[side]) or nil
      s.blades[#s.blades + 1] = { g, tip, side, travel }
      s.last[side] = tip
    end
    s.idx = s.idx + 1
  end
  if s.idx > n then
    for _, st in pairs(s.strokes) do st:finish(3) end
    self.lastSweep = s
    self.sweep = nil
  end
end

-- cibles touchées par la lame depuis la dernière touche ; renvoie { {dummy, point de contact, côté, sens du geste} }
function H:sweepTargets(tol)
  local s = self.sweep or self.lastSweep
  local out = {}
  if not s then return out end
  for _, d in ipairs(self.env.dummies) do
    local c, hd = d:chest(), d:head()
    local best, bp, bs, btr = 1e9, nil, 1, nil
    for i = s.hitFrom, #s.blades do
      local b = s.blades[i]
      local d1 = segDist(c, b[1], b[2])
      local d2 = segDist(hd, b[1], b[2]) + 0.4
      local dd = math.min(d1, d2)
      if dd < best then best, bp, bs, btr = dd, segClosest(c, b[1], b[2]), b[3], b[4] end
    end
    if best <= (tol or 2.2) then out[#out + 1] = { d, bp, bs, btr } end
  end
  s.hitFrom = #s.blades + 1
  return out
end

-- touches « tout autour » (lotus) : tout ce qui est à moins de r du héros
function H:radialTargets(r)
  local out = {}
  for _, d in ipairs(self.env.dummies) do
    local to = flat(d.pos - self.pos)
    if to.Magnitude <= r then
      local u = to.Magnitude > 0.1 and to.Unit or self:forward()
      out[#out + 1] = { d, d:chest() - u * 0.9, 1, u:Cross(V3(0, 1, 0)) }
    end
  end
  return out
end

-- touches du pas de l'ombre : tout ce qui est sur la ligne départ -> arrivée
function H:passTargets()
  local b = self.blink
  local out = {}
  if not b or b.toDagger then return out end
  for _, d in ipairs(self.env.dummies) do
    if segDist(flat(d.pos), flat(b.from), flat(b.dest)) <= 2.4 then out[#out + 1] = { d, d:chest() - b.dir * 0.9, 1, b.dir } end
  end
  return out
end

------------------------------------------------------------------ impact
-- cfg : dmg, force, launch, hs, kind, star, lines, shake, crit, sw, fin, floor, crack ; bp = point de la lame ; travel = sens du geste
function H:strike(d, cfg, bp, side, power, travel)
  power = power or 1
  local col = self.kit.col
  local dir = flat(d.pos - self.pos)
  if dir.Magnitude < 0.1 then dir = self:forward() end
  dir = dir.Unit
  -- point de contact : à la surface de la cible, côté de la lame
  local c = cfg.eye and d:head() or d:chest()
  local toB = (bp or (c - dir)) - c
  local at = c + (toB.Magnitude > 0.01 and toB.Unit or -dir) * 0.85
  local crit = cfg.crit or Util.chance(0.1)
  local dmg = math.floor(cfg.dmg * power * Util.rand(0.92, 1.08) * (crit and 1.5 or 1))
  local sw = cfg.sw or side or 1
  -- la cible tourne dans le sens où la lame l'emporte (la lame va vers la gauche du héros = vers la droite de la cible)
  d:hit(dir, { force = cfg.force * power, launch = cfg.launch or 0, kind = cfg.kind, side = -sw, dmg = dmg, floor = cfg.floor, color = col.light })
  -- 1) arrêt sur image : héros et cible figés ensemble (le coup « rentre »)
  d.freeze = cfg.hs
  self.player:hitstop(cfg.hs)
  if cfg.fin then
    -- temps fort : après l'arrêt sur image, un court ralenti (la cible part lentement, puis tout reprend)
    self.slowDelay, self.slowT = cfg.hs, SLOW_T
    if self.env.cam then self.env.cam.punchFov(-9, 0.5) end
  end
  -- 2) effets du contact, tous plus courts que 0,2 s, une seule couleur d'accent
  local tr = travel
  if not tr or tr.Magnitude < 0.01 then tr = -self:right() * sw end
  tr = tr.Unit
  local thrust = math.abs(tr:Dot(dir)) > 0.75
  Fx.flash(at, 0.4 * power, 1.2 * power, 0.06, col.white)
  if thrust then
    Fx.star(at, cfg.star * (0.8 + 0.2 * power), col.main, 0.1 + 0.02 * power)
    if cfg.lines > 0 then Fx.speedLines(at - dir * 1.2, dir, cfg.lines, 3 + power * 1.5, 0.6, 0.16, col.light) end
  else
    Fx.cut(at, tr + V3(0, 0.12, 0), 1.2 + cfg.star * 1.1, col.main, 0.26 + 0.05 * cfg.star, 0.12 + 0.03 * power)
    if cfg.star >= 2.4 then Fx.star(at, cfg.star * 0.7, col.main, 0.1) end
  end
  Fx.sparks(at, dir + V3(0, 0.35, 0), math.floor(5 + 3 * power), 16 + 6 * power, col.light)
  if cfg.fin then
    -- effets qui RESTENT : poussière qui retombe lentement, onde au sol, étoile un peu plus longue
    Fx.dust(d.pos + dir * 0.6, 10, 3.5, dir, 1.2)
    Fx.ring(V3(d.pos.X, 0.15, d.pos.Z), V3(0, 1, 0), 1, 6, 0.5, 0.35, DUST)
    Fx.star(at, cfg.star * 1.2, col.main, 0.18)
  else
    Fx.dust(d.pos + dir * 0.6, cfg.kind == "lift" and 4 or 2, 2, dir, 0.6)
  end
  if cfg.crack then
    Fx.cracks(V3(d.pos.X, 0, d.pos.Z), 5, 7, 2.0)
    Fx.debris(V3(d.pos.X, 0.4, d.pos.Z), 8, 1)
  end
  local ui = self.env.ui
  if ui then ui.damage(at + V3(0, 1.2, 0), tostring(dmg), crit) end
  if self.env.cam then self.env.cam.shake(cfg.shake * power, 0.08 + 0.04 * power) end
  return at
end

function H:bumpCombo(n)
  self.hits = self.hits + n
  local st = self.kit.STEP[self.combo]
  if self.env.ui then self.env.ui.combo(self.hits, self.state == "attack" and st and st.name or nil) end
end

------------------------------------------------------------------ racine
function H:pushRoot(clip)
  local d = Anim.moveAt(clip, self.player:progress()) * self.moveK
  local delta = d - self.moveD
  self.moveD = d
  if delta == 0 then return end
  local step = delta
  if delta > 0 then
    local t = self:nearest(20)
    if t then
      local to = flat(t.pos - self.pos)
      if to.Magnitude > 0.01 and to.Unit:Dot(self:forward()) > 0.6 then step = math.min(delta, math.max(0, to.Magnitude - (self.reach or REACH))) end
    end
  end
  self.pos = self.pos + self:forward() * step
end

-- allonge la poussée du clip pour atteindre la cible : c'est la MOBILITÉ du coup (jusqu'à maxExtra studs de plus)
function H:gapClose(clip, dist, maxExtra)
  local total = Anim.moveAt(clip, clip.length)
  self.moveK = 1
  if dist and total > 0 then
    local extra = math.clamp(dist - (self.reach or REACH) - total, 0, maxExtra or 4)
    self.moveK = (total + extra) / total
  end
end

function H:play(name, onMarker, onDone, fadeIn)
  local clip = Anim.Data.clips[name]
  self.curClip = clip
  self.moveD = 0
  self.player:play(name, { fadeIn = fadeIn or 0.05, onMarker = onMarker, onDone = onDone })
  return clip
end

------------------------------------------------------------------ enchaînements
function H:nextStep()
  if self.routeNext then
    local r = self.routeNext
    self.routeNext = nil
    return r
  end
  local st = self.kit.STEP[self.combo]
  return st and st.nxt or 1
end

-- fenêtre d'enchaînement : juste après le finisseur (4e coup), E et F ouvrent chacun une suite différente (comme à l'étape 4)
function H:canRoute()
  if self.combo ~= 4 or self.routeNext then return false end
  return (self.state == "attack" and self.window) or (self.state == "free" and self.expire > 0)
end

function H:canAct()
  return self.state == "free" or ((self.state == "attack" or self.state == "dodge") and self.window)
end

function H:attack()
  local s = self.state
  if s == "free" then
    if self.expire <= 0 then self.combo = 0 self.routeNext = nil end
    self:startStep(self:nextStep())
  elseif s == "attack" or s == "dodge" then
    if self.window then self:startStep(self:nextStep()) else self.buffer = true end
  end
end

-- Q / E / F : une compétence = un coup spécial de la table, avec sa recharge. Elles s'enchaînent au combo (fenêtre de fin de coup).
function H:cast(key)
  local sk = self.kit.skills[key]
  if not sk then return end
  local ready = self.cd[key] <= 0 or (key == "q" and self.planted ~= nil)
  if not ready or not self:canAct() then return end
  self.cd[key] = (key == "q" and self.planted) and math.min(1.5, self.kit.cd.q) or self.kit.cd[key]
  local routed = self:canRoute() and self.kit.routes[key]
  self.routeNext = nil
  self:startStep(sk.step)
  if routed then
    -- le clic suivant part sur la suite propre à cette touche au lieu de revenir au premier coup
    self.routeNext = routed
    if self.env.ui then self.env.ui.combo(self.hits, self.kit.routeNames[key]) end
  end
end

-- l'éclipse se lance de loin (on doit VOIR les dagues partir) : recul ou approche pendant la montée, jusqu'à 6,5-9 studs de la cible
function H:keepDistance(target, dmin, dmax, t0, t1)
  if not target then return end
  local c = flat(target.pos)
  local rel = flat(self.pos) - c
  local r0 = rel.Magnitude
  if r0 < 0.1 or (r0 >= dmin and r0 <= dmax) then return end
  local want = math.clamp(r0, dmin, dmax)
  local dir = rel.Unit
  Util.over(t1 - t0, function(a)
    local r = r0 + (want - r0) * Util.outCubic(a)
    self.pos = V3(c.X + dir.X * r, self.pos.Y, c.Z + dir.Z * r)
  end, nil, t0)
end

-- glissade autour de la cible pendant l'armement (suite « contournement ») : la distance tend vers la portée du coup
function H:orbit(target, deg, reach)
  local c = flat(target.pos)
  local rel = flat(self.pos) - c
  local r0 = rel.Magnitude
  if r0 < 0.5 then return end
  local a0 = math.atan2(rel.X, rel.Z)
  local a1 = a0 + math.rad(deg)
  self.rig:ghost(self.kit.col.main, 0.22, 0.55)
  Fx.dust(self:ground(), 3, 1.6, -self:forward(), 0.4)
  Util.over(0.16, function(a)
    local u = Util.outCubic(a)
    local ang = a0 + (a1 - a0) * u
    local r = r0 + (reach - r0) * u
    self.pos = V3(c.X + math.sin(ang) * r, self.pos.Y, c.Z + math.cos(ang) * r)
    self.yaw = yawOf(c - flat(self.pos))
  end)
end

function H:startStep(n)
  local cfg = self.kit.STEP[n]
  local clip = Anim.Data.clips[cfg.clip]
  self.state = "attack"
  self.combo = n
  self.window, self.buffer = false, false
  self.expire = 0
  self:endSweep()
  if n == 1 then self.hits = 0 end
  local target, dist = self:aim(cfg.range or 12)
  self.blinkTarget = target
  self.reach = cfg.reach
  if cfg.special or cfg.orbit then self.moveK = 1 else self:gapClose(clip, dist, cfg.maxGap or 4) end
  if cfg.orbit and target then self:orbit(target, cfg.orbit, cfg.reach) end
  if cfg.special == "ultime" then self:keepDistance(target, 6.5, 9, 0.18, 0.9) end
  if cfg.cd and self.env.ui then self.env.ui.combo(self.hits, cfg.name) end
  self:play(cfg.clip, function(name, mt) self:onMarker(name, n, mt) end, function()
    if self.blinking then self.blinking = false self.rig:setAlpha(0) end
    self.rig:setWeapon(1, true)
    self.rig:setWeapon(-1, true)
    if self.state == "attack" and self.combo == n then
      self.state = "free"
      self.expire = 0.75
    end
  end, n == 1 and 0.05 or 0.06)
end

function H:onMarker(name, n, mt)
  local cfg = self.kit.STEP[n]
  local clip = Anim.Data.clips[cfg.clip]
  local col = self.kit.col
  if name == "TrailOn" then
    self:startSweep(clip, mt, { width = cfg.width or 0.8, life = cfg.fin and 0.28 or 0.2, filaments = (cfg.star >= 2.4) and 3 or 2 })
  elseif name == "TrailOff" then
    self:emitSweep(true)
  elseif string.sub(name, 1, 3) == "Hit" then
    self:doHit(n, tonumber(string.sub(name, 4)) or 1)
  elseif name == "Blink" then
    self:blinkStart(cfg)
  elseif name == "Appear" then
    self:blinkEnd(cfg)
  elseif name == "Throw" then
    if cfg.special == "ultime" then self:ultThrow(cfg) else self:throwDagger(cfg) end
  elseif name == "Recall" then
    self:ultRecall(cfg)
  elseif name == "Land" then
    Fx.dust(self:ground(), 5, 2.4, V3(0, 0, 0), 0.6)
    Fx.ring(self:ground() + V3(0, 0.15, 0), V3(0, 1, 0), 0.6, 3.6, 0.22, 0.25, DUST)
  elseif name == "Slam" then
    -- le coup final touche le sol : fissures et poussière, une seule fois
    local g = self:ground() + self:forward() * (self.reach or 4)
    Fx.cracks(g, 5, 7, 2.2)
    Fx.ring(g + V3(0, 0.15, 0), V3(0, 1, 0), 1, 6, 0.3, 0.4, DUST)
    Fx.ring(g + V3(0, 0.2, 0), V3(0, 1, 0), 0.5, 3.2, 0.18, 0.28, col.main)
    Fx.dust(g, 10, 4, V3(0, 0, 0), 0.9)
    Fx.debris(g + V3(0, 0.4, 0), 8, 1)
    if self.env.cam then self.env.cam.shake(0.8, 0.28) self.env.cam.punchFov(-9, 0.4) end
    if self.env.world then self.env.world.bloomPulse(1.3, 0.4) end
  elseif name == "ComboWindow" then
    self.window = true
    if self.buffer then
      self.buffer = false
      self:startStep(self:nextStep())
    end
  end
end

function H:doHit(n, idx)
  local cfg = self.kit.STEP[n]
  local hc = (cfg.hits and cfg.hits[idx]) or cfg
  local list
  if hc.pass then
    list = self:passTargets()
  elseif cfg.radial then
    list = self:radialTargets(cfg.radial)
  else
    self:emitSweep()
    list = self:sweepTargets(hc.tol or cfg.tol or 2.2)
  end
  for _, h in ipairs(list) do self:strike(h[1], hc, h[2], h[3], 1, h[4]) end
  if #list > 0 then self:bumpCombo(#list) end
  if #list == 0 and not hc.pass then
    -- coup dans le vide : juste un souffle (on voit quand même la portée)
    local _, tip = self.rig:bladeWorld(cfg.hands and cfg.hands[1] or 1)
    Fx.speedLines(tip, self:forward(), 2, 2.2, 0.4, 0.12, self.kit.col.light)
  end
  if hc.fin and #list > 0 then
    Fx.dust(self:ground() + self:forward() * 1.2, 6, 3, V3(0, 0, 0), 0.7)
  end
end

------------------------------------------------------------------ pas de l'ombre (Q) : on disparaît, on réapparaît derrière
function H:blinkStart(cfg)
  local col = self.kit.col
  local from = self.pos
  local fwd = self:forward()
  local target = self.blinkTarget
  local toDagger = cfg.special == "shunpo" and self.planted ~= nil
  local dest
  if toDagger then
    dest = flat(self.planted.pos)
  elseif target then
    local dir = flat(target.pos - from)
    dest = flat(target.pos) + (dir.Magnitude > 0.1 and dir.Unit or fwd) * cfg.behind
  else
    dest = flat(from) + fwd * 9
  end
  if flat(dest).Magnitude > ARENA then dest = flat(dest).Unit * ARENA end
  dest = V3(dest.X, from.Y, dest.Z)
  local dvec = dest - from
  local dir = dvec.Magnitude > 0.1 and dvec.Unit or fwd
  self.blink = { from = from, dest = dest, dir = dir, toDagger = toDagger, target = toDagger and self.planted.target or target }
  self.blinking = true
  self.rig:ghost(col.main, 0.3, 0.45)
  self.rig:setAlpha(1)
  -- le trajet : un ruban qui file au-dessus du sol, quelques lignes de vitesse, de la poussière au départ
  local pts = {}
  for i = 0, 7 do
    local u = i / 7
    pts[#pts + 1] = from:Lerp(dest, u) + V3(0, 3 + math.sin(u * math.pi) * 0.5, 0)
  end
  Fx.streak(pts, 0.9, 0.24, col.main, col.white)
  Fx.speedLines(from + V3(0, 3, 0), dir, 4, 4.5, 0.9, 0.16, col.light)
  Fx.dust(flat(from), 4, 2, -dir, 0.5)
  if self.env.cam then self.env.cam.punchFov(5, 0.25) end
end

function H:blinkEnd(cfg)
  local col = self.kit.col
  local b = self.blink
  if not b then return end
  self.pos = b.dest
  self.blinking = false
  -- on réapparaît face à la cible (le clip montre le corps encore tourné dans le sens de la course, puis qui se retourne)
  local face = b.target and flat(b.target.pos - b.dest) or nil
  if not face or face.Magnitude < 0.1 then
    local t = self:nearest(14, b.dest)
    face = t and flat(t.pos - b.dest) or -b.dir
  end
  self.yaw = yawOf(face)
  self.rig:setAlpha(0)
  self.rig:highlight(col.light, 0.2, 0.5)
  Fx.ring(flat(b.dest) + V3(0, 0.2, 0), V3(0, 1, 0), 0.5, 3.4, 0.2, 0.25, col.main)
  Fx.sparks(b.dest + V3(0, 2.5, 0), V3(0, 1, 0), 8, 14, col.light)
  Fx.dust(flat(b.dest), 4, 2, b.dir, 0.5)
  if b.toDagger then
    self:unplant(true)
    if self.env.cam then self.env.cam.shake(0.1, 0.1) end
  end
end

------------------------------------------------------------------ lancer (E, dagues) : la dague part, touche, se plante à côté de la cible
function H:unplant(spark)
  local p = self.planted
  if not p then return end
  if spark then Fx.sparks(p.pos + V3(0, 1, 0), V3(0, 1, 0), 8, 12, self.kit.col.light) end
  Util.destroy(p.part)
  Util.destroy(p.cap)
  self.planted = nil
end

function H:throwDagger(cfg)
  local col = self.kit.col
  local fwd, rt = self:forward(), self:right()
  local target = self.blinkTarget
  local from = self.rig:fistWorld(1)
  local to, plant
  if target then
    to = target:chest()
    plant = flat(target.pos) + rt * 3.4
  else
    plant = self:ground() + fwd * 12
    to = plant + V3(0, 1.2, 0)
  end
  self:unplant()
  self.rig:setWeapon(1, false)
  Util.later(0.42, function() if self.rig then self.rig:setWeapon(1, true) Fx.sparks(self.rig:fistWorld(1), V3(0, 1, 0), 4, 8, col.light) end end)
  local blade = Util.part({ Size = V3(0.12, 0.12, 1.5), Material = Enum.Material.Metal, Color = Color3.fromRGB(206, 214, 226), CFrame = CFrame.new(from) })
  local cap = Util.part({ Size = V3(0.2, 0.2, 0.4), Color = col.main, CFrame = CFrame.new(from) })
  local dur = math.clamp(flat(to - from).Magnitude / 70, 0.14, 0.34)
  local dirv = (to - from)
  dirv = dirv.Magnitude > 0.1 and dirv.Unit or fwd
  Fx.speedLines(from, dirv, 3, 3, 0.4, 0.14, col.light)
  Util.over(dur, function(a)
    local p = from:Lerp(to, a) + V3(0, math.sin(a * math.pi) * 0.9, 0)
    local cf = CFrame.lookAt(p, p + dirv) * CFrame.Angles(0, 0, a * 18)
    blade.CFrame = cf
    cap.CFrame = cf * CFrame.new(0, 0, 0.9)
  end, function()
    Util.destroy(blade)
    Util.destroy(cap)
    if target then
      local list = { { target, to - dirv * 0.8, 1, dirv } }
      for _, h in ipairs(list) do self:strike(h[1], cfg, h[2], h[3], 1, h[4]) end
      self:bumpCombo(1)
    end
    -- la dague se plante au sol, penchée ; une onde au sol dit « elle est là »
    local g = V3(plant.X, 0, plant.Z)
    local stem = Util.part({ Size = V3(0.16, 1.7, 0.16), Material = Enum.Material.Metal, Color = Color3.fromRGB(206, 214, 226), CFrame = CFrame.new(g + V3(0, 0.75, 0)) * CFrame.Angles(0.2, Util.rand(0, 6), 0.15) })
    local top = Util.part({ Size = V3(0.28, 0.4, 0.28), Color = col.main, CFrame = CFrame.new(g + V3(0, 1.75, 0)) * CFrame.Angles(0.2, 0, 0.15) })
    self.planted = { pos = g, part = stem, cap = top, t = PLANT_T, pulse = 0, target = target }
    Fx.ring(g + V3(0, 0.15, 0), V3(0, 1, 0), 0.4, 2.4, 0.2, 0.2, col.main)
    Fx.dust(g, 3, 1.6, V3(0, 0, 0), 0.5)
  end)
end

------------------------------------------------------------------ éclipse (R, dagues) : deux dagues dans les yeux en l'air, rappel avec la cible au sol
-- dague en vol de fromFn() à toFn() (fonctions : le rappel suit les mains en direct)
function H:flyDagger(fromFn, toFn, dur, arc, onDone)
  local col = self.kit.col
  local blade = Util.part({ Size = V3(0.12, 0.12, 1.5), Material = Enum.Material.Metal, Color = Color3.fromRGB(206, 214, 226), CFrame = CFrame.new(fromFn()) })
  local cap = Util.part({ Size = V3(0.2, 0.2, 0.4), Color = col.main, CFrame = CFrame.new(fromFn()) })
  Util.over(dur, function(a)
    local f, t = fromFn(), toFn()
    local dv = t - f
    dv = dv.Magnitude > 0.1 and dv.Unit or V3(0, 0, -1)
    local p = f:Lerp(t, a) + V3(0, math.sin(a * math.pi) * arc, 0)
    local cf = CFrame.lookAt(p, p + dv) * CFrame.Angles(0, 0, a * 18)
    blade.CFrame = cf
    cap.CFrame = cf * CFrame.new(0, 0, 0.9)
  end, function()
    Util.destroy(blade)
    Util.destroy(cap)
    if onDone then onDone() end
  end)
end

function H:ultThrow(cfg)
  local col = self.kit.col
  local target = self.blinkTarget
  self.rig:setWeapon(1, false)
  self.rig:setWeapon(-1, false)
  self.ult = { target = target }
  local fwd = self:forward()
  local face = target and flat(self.pos - target.pos) or -fwd
  face = face.Magnitude > 0.1 and face.Unit or -fwd
  local side = face:Cross(V3(0, 1, 0))
  for i, s in ipairs({ 1, -1 }) do
    local from = self.rig:fistWorld(s)
    local to = target and (target:head() + face * 0.55 + side * 0.28 * s) or (from + fwd * 12)
    local dv = (to - from)
    dv = dv.Magnitude > 0.1 and dv.Unit or fwd
    Util.later((i - 1) * 0.1, function()
      Fx.speedLines(from, dv, 3, 3, 0.3, 0.14, col.light)
      self:flyDagger(function() return from end, function() return to end, math.clamp((to - from).Magnitude / 36, 0.16, 0.34), 0.3, function()
        if target and cfg.eyes then
          self:strike(target, cfg.eyes[i], to, 1, 1, dv)
          self:bumpCombo(1)
        end
      end)
    end)
  end
end

function H:ultRecall(cfg)
  local col = self.kit.col
  local u = self.ult
  local target = u and u.target
  local fwd = self:forward()
  local from = target and target:chest() or (self:ground() + fwd * 6 + V3(0, 1, 0))
  if target and cfg.recall then
    local back = flat(self.pos - target.pos)
    back = back.Magnitude > 0.1 and back.Unit or -fwd
    self:strike(target, cfg.recall, from + back * 0.5, 1, 1, back)
    self:bumpCombo(1)
  end
  for _, s in ipairs({ 1, -1 }) do
    self:flyDagger(function() return from end, function() return self.rig:fistWorld(s) end, 0.3, 1.2, function()
      self.rig:setWeapon(s, true)
      Fx.sparks(self.rig:fistWorld(s), V3(0, 1, 0), 4, 8, col.light)
    end)
  end
  self.ult = nil
end

------------------------------------------------------------------ esquive (Espace) ; le clic juste après lance la riposte
function H:dodge(mv)
  local kit = self.kit
  -- dagues : s'il y a une dague plantée, Espace = pas de l'ombre vers elle (au lieu de la roulade)
  if kit.id == "dague" and self.planted and self:canAct() then
    self:cast("q")
    return
  end
  if not (self.state == "free" or (self.state == "attack" and self.window)) or self.cd.dodge > 0 then return end
  self.cd.dodge = kit.cd.dodge
  self:endSweep()
  self.state = "dodge"
  self.window, self.buffer = false, false
  self.expire = 0
  self.combo = 0
  self.routeNext = kit.counter
  local dir = (mv and mv.Magnitude > 0.1) and flat(mv).Unit or -self:forward()
  if dir:Dot(self:forward()) > -0.5 then self.yaw = yawOf(dir) end
  local from = self.pos
  local to = from + dir * kit.dodgeDist
  if flat(to).Magnitude > ARENA then to = flat(to).Unit * ARENA end
  self.rig:ghost(self.kit.col.main, 0.25, 0.55)
  Fx.dust(self:ground(), 3, 1.8, -dir, 0.5)
  self.curClip = nil
  self.player:play(kit.dodgeClip, { fadeIn = 0.04,
    onMarker = function(name)
      if name == "ComboWindow" then
        self.window = true
        if self.buffer then self.buffer = false self:startStep(self:nextStep()) end
      end
    end,
    onDone = function() if self.state == "dodge" then self.state = "free" self.expire = 0.8 end end })
  Util.over(0.26, function(a) self.pos = from:Lerp(to, Util.outCubic(a)) end, function() Fx.dust(self:ground(), 2, 1.4, dir, 0.4) end)
  Util.later(0.1, function() self.rig:ghost(self.kit.col.main, 0.2, 0.65) end)
end

------------------------------------------------------------------ boucle
-- échelle de temps du jeu (ralenti des finisseurs) : appelée par Main avec le dt réel, avant les mises à jour
function H:timeScale(dt)
  if self.slowDelay > 0 then
    self.slowDelay = self.slowDelay - dt
    return 1
  end
  if self.slowT > 0 then
    self.slowT = self.slowT - dt
    local u = 1 - math.max(0, self.slowT) / SLOW_T
    -- ralenti plein pendant 60 %, puis retour progressif à la vitesse normale
    return u < 0.6 and SLOW_K or SLOW_K + (1 - SLOW_K) * Util.smooth((u - 0.6) / 0.4)
  end
  return 1
end

function H:update(dt, t, mv)
  self.t = t
  local kit = self.kit
  local ui = self.env.ui
  for k, v in pairs(self.cd) do
    if v > 0 then self.cd[k] = math.max(0, v - dt) end
    if ui then ui.cooldown(k, (self.planted and k == "q") and 0 or (self.cd[k] / kit.cd[k])) end
  end
  if ui and ui.hint then
    ui.hint(self:canRoute() and kit.hint or ((self.planted and kit.id == "dague") and "Q ou Espace : pas de l'ombre vers la dague" or nil))
  end
  -- dague plantée : elle pulse, puis disparaît
  local pl = self.planted
  if pl then
    pl.t = pl.t - dt
    pl.pulse = pl.pulse - dt
    if pl.pulse <= 0 then
      pl.pulse = 0.9
      Fx.ring(pl.pos + V3(0, 0.15, 0), V3(0, 1, 0), 0.4, 1.8, 0.45, 0.12, kit.col.main)
    end
    if pl.t <= 0 then self:unplant() end
  end
  if self.expire > 0 then
    self.expire = self.expire - dt
    if self.expire <= 0 then
      self.combo = 0
      self.routeNext = nil
    end
  end
  local moving = mv.Magnitude > 0.1
  if self.state == "free" then
    local want = moving and (mv.Unit * math.min(1, mv.Magnitude) * kit.speed) or V3(0, 0, 0)
    self.vel = self.vel:Lerp(want, math.min(1, dt * (moving and 10 or 8)))
    self.pos = self.pos + self.vel * dt
    if moving then self.yaw = self.yaw + angDiff(self.yaw, yawOf(mv)) * math.min(1, dt * 12) end
  else
    self.vel = self.vel * math.max(0, 1 - 10 * dt)
  end
  if self.curClip and self.state == "attack" and self.player.clip == self.curClip then
    self:pushRoot(self.curClip)
  end
  -- collision simple avec les mannequins : on ne les traverse pas (sauf en disparaissant)
  if not self.blinking then
    for _, d in ipairs(self.env.dummies) do
      local to = flat(self.pos - d.pos)
      local m = to.Magnitude
      if m < kit.body and not d:isAirborne() then
        self.pos = flat(d.pos) + (m > 0.01 and to.Unit or -self:forward()) * kit.body + V3(0, self.pos.Y, 0)
      end
    end
  end
  local r = flat(self.pos).Magnitude
  if r > ARENA then self.pos = flat(self.pos).Unit * ARENA end
  -- pose
  local speed = flat(self.vel).Magnitude
  self.moveBlend = self.moveBlend + ((speed > 3 and 1 or 0) - self.moveBlend) * math.min(1, dt * 10)
  self.phase = self.phase + dt * (6 + speed * 0.42)
  local idle = Anim.idlePose(t, kit.rig)
  local loco = (self.moveBlend > 0.02) and Anim.blend(idle, Anim.runPose(self.phase, math.min(1, speed / kit.speed), kit.rig), self.moveBlend) or idle
  local out = self.player:update(dt, loco)
  self.rig.snap = true
  self.rig.lift = self.h
  self.rig:setGround(self.pos, self.yaw)
  self.rig:applyPose(out)
  self.rig:updateChains(math.min(dt, 1 / 30))
  self:emitSweep()
end

return H
