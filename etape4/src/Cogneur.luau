-- Cogneur : le bagarreur jouable (coups de poing de base, début de MMO). Machine à états :
-- free / attack / charge / release / clap / dodge.
-- Principe repris de l'étape 3 : LA TRAÎNÉE SUIT LES JOINTURES. Au marqueur TrailOn, on échantillonne le clip (60 Hz)
-- avec la même FK + IK que le corps ; le ruban et la détection de touche utilisent ces mêmes points.
-- Ce qui fait la qualité d'un coup de base (dans l'ordre) : anticipation courte -> départ sec -> ARRÊT SUR IMAGE au
-- contact -> réaction de la cible propre au coup -> petit effet très bref -> retour en garde fluide.
local Util = require(script.Parent.Util)
local Rig = require(script.Parent.Rig)
local Anim = require(script.Parent.Anim)
local Fx = require(script.Parent.Fx)
local V3 = Vector3.new
local K = Fx.COL

local H = {}
H.__index = H

local SPEED, ARENA = 22, 62
local CD = { charge = 3, clap = 5, dodge = 0.8, relance = 1 }
local RELANCE_CD = 6
local SLOW_T, SLOW_K = 0.25, 0.3
local REACH = 4.6 -- distance racine -> centre de la cible au contact (bras tendu) ; chaque coup peut la changer

-- une ligne par coup du combo : chaque coup est un peu plus lourd et réagit différemment.
-- Arrêt sur image (hs) en PALIERS : 0,03 jab -> 0,05 -> 0,07 -> 0,20-0,24 pour les finisseurs (fin = true).
-- Un finisseur ajoute : zoom caméra, court ralenti après l'arrêt (la cible part au ralenti), effets qui restent au sol.
local STEP = {
  { clip = "J1", reach = 4.5, dmg = 42, force = 7, launch = 0, hs = 0.03, kind = "head", star = 1.6, ring = 0, lines = 3, shake = 0.12, crit = false },
  { clip = "J2", reach = 4.6, dmg = 58, force = 10, launch = 0, hs = 0.05, kind = "head", star = 2.1, ring = 1.8, lines = 4, shake = 0.2, crit = false },
  { clip = "J3", reach = 3.4, dmg = 74, force = 12, launch = 0, hs = 0.07, kind = "side", star = 2.4, ring = 2.4, lines = 0, shake = 0.3, crit = false },
  { clip = "J4", reach = 3.4, dmg = 120, force = 6, launch = 22, hs = 0.2, kind = "lift", star = 3.0, ring = 3.2, lines = 5, shake = 0.55, crit = true, up = true, fin = true },
  -- suite (après Q) : ample -> compact -> plaqué au sol. Peu de recul (force basse) pour garder la cible à portée.
  { clip = "K1", reach = 3.5, dmg = 90, force = 4, launch = 0, hs = 0.07, kind = "side", star = 2.6, ring = 2.6, lines = 0, shake = 0.3, crit = false, name = "Grand crochet" },
  { clip = "K2", reach = 3.5, dmg = 90, force = 4, launch = 0, hs = 0.06, kind = "side", star = 2.5, ring = 2.4, lines = 0, shake = 0.28, crit = false, name = "Revers" },
  { clip = "K3", reach = 4.3, dmg = 70, force = 3, launch = 0, hs = 0.045, kind = "head", star = 2.0, ring = 0, lines = 3, shake = 0.18, crit = false, name = "Direct court" },
  { clip = "K4", reach = 4.3, dmg = 50, force = 2, launch = 0, hs = 0.03, kind = "head", star = 1.7, ring = 0, lines = 2, shake = 0.14, crit = false, name = "Rafale" },
  { clip = "K5", reach = 3.6, dmg = 260, force = 3, launch = 0, hs = 0.24, kind = "gut", star = 3.4, ring = 0, lines = 0, shake = 0.5, crit = true, floor = true, name = "Crochet plaqueur", fin = true },
}
-- enchaînements ouverts après l'uppercut : E (express) puis clic -> 10-12, F (fracas) puis clic -> 13-15
STEP[10] = { clip = "E1", reach = 3.3, dmg = 70, force = 5, launch = 0, hs = 0.05, kind = "side", star = 2.0, ring = 0, lines = 0, shake = 0.2, name = "Coude", elbow = true }
STEP[11] = { clip = "E2", reach = 3.2, dmg = 80, force = 3, launch = 0, hs = 0.07, kind = "gut", star = 2.4, ring = 2.0, lines = 0, shake = 0.3, name = "Genou", knee = true }
STEP[12] = { clip = "E3", reach = 4.4, dmg = 180, force = 32, launch = 0, hs = 0.22, kind = "gut", star = 3.0, ring = 3.0, lines = 6, shake = 0.6, crit = true, name = "Bélier", fin = true }
STEP[13] = { clip = "F1", reach = 3.4, dmg = 70, force = 2, launch = 0, hs = 0.06, kind = "gut", star = 2.0, ring = 0, lines = 0, shake = 0.2, name = "Au foie" }
STEP[14] = { clip = "F2", reach = 3.4, dmg = 80, force = 2, launch = 9, hs = 0.06, kind = "lift", up = true, star = 2.4, ring = 2.0, lines = 3, shake = 0.3, name = "Uppercut court" }
STEP[15] = { clip = "F3", reach = 3.2, dmg = 200, force = 22, launch = 0, hs = 0.22, kind = "head", star = 3.2, ring = 2.6, lines = 0, shake = 0.6, crit = true, name = "Coup de tête", head = true, fin = true }
-- Espace après l'uppercut : low kick (16) puis clics -> 17-19
STEP[16] = { clip = "S0", reach = 3.4, dmg = 60, force = 1, launch = 0, hs = 0.08, kind = "gut", star = 2.0, ring = 0, lines = 0, shake = 0.3, name = "Low kick", foot = true, kneel = true }
STEP[17] = { clip = "L1", reach = 3.4, dmg = 80, force = 1, launch = 0, hs = 0.07, kind = "head", star = 2.4, ring = 2.2, lines = 0, shake = 0.3, name = "Marteau" }
STEP[18] = { clip = "L2", reach = 3.4, dmg = 80, force = 3, launch = 0, hs = 0.06, kind = "lift", star = 2.3, ring = 0, lines = 2, shake = 0.25, name = "Crochet remontant", standUp = true }
STEP[19] = { clip = "L3", reach = 3.8, dmg = 220, force = 34, launch = 0, hs = 0.22, kind = "gut", star = 3.2, ring = 3.0, lines = 5, shake = 0.6, crit = true, name = "Retourné", foot = true, fin = true }
-- coup suivant dans chaque chaîne (nil = fin de chaîne, on repart au jab)
local NXT = { 2, 3, 4, nil, 6, 7, 8, 9, nil, 11, 12, nil, 14, 15, nil, 17, 18, 19, nil }
local NAMES = { "Jab", "Direct", "Crochet plongeant", "Uppercut" }
for i, st in pairs(STEP) do st.name = st.name or NAMES[i] st.nxt = NXT[i] end
local WIDTH = { 0.75, 0.75, 0.75, 1.0, 1.1, 1.0, 0.7, 0.6, 1.3, 0.7, 0.7, 1.2, 0.8, 0.8, 0.8, 0.9, 0.9, 0.8, 1.2 }

local function flat(v) return V3(v.X, 0, v.Z) end
local function yawOf(d) return math.atan2(-d.X, -d.Z) end
local function angDiff(a, b) return ((b - a + math.pi) % (math.pi * 2)) - math.pi end
local function segDist(p, a, b)
  local ab = b - a
  local l2 = ab:Dot(ab)
  if l2 < 1e-6 then return (p - a).Magnitude end
  local u = math.clamp((p - a):Dot(ab) / l2, 0, 1)
  return (p - (a + ab * u)).Magnitude
end

------------------------------------------------------------------ construction
function H.new(env)
  local self = setmetatable({}, H)
  self.env = env
  self.rig = Rig.build({ name = "Cogneur", kind = "brawler" })
  self.player = Anim.newPlayer(self.rig)
  self.pos = V3(0, 0, 16)
  self.yaw = 0
  self.vel = V3(0, 0, 0)
  self.h = 0
  self.state = "free"
  self.combo, self.expire, self.hits = 0, 0, 0
  self.window, self.buffer = false, false
  self.moveD, self.moveK = 0, 1
  self.phase, self.moveBlend = 0, 0
  self.cd = { charge = 0, clap = 0, dodge = 0, relance = 0 }
  self.relanceCd = 0
  self.slowDelay, self.slowT = 0, 0
  self.ext = false
  self.charge, self.gatherT = 0, 0
  self.t = 0
  self.rig:setGround(self.pos, self.yaw)
  self.rig:applyPose(Anim.idlePose(0), true)
  self.rig:resetChains()
  return self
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

------------------------------------------------------------------ la traînée suit les jointures
function H:endSweep()
  if self.sweep then self:emitSweep(true) end
  self.sweep = nil
end

function H:startSweep(clip, t0, opts)
  opts = opts or {}
  self:endSweep()
  local t1 = Anim.marker(clip, "TrailOff") or (t0 + 0.15)
  local sides = (clip.fist == 0) and { 1, -1 } or { clip.fist or 1 }
  local samples = {}
  local ts = t0
  while ts <= t1 + 1e-6 do
    local pose = Anim.sample(clip, ts)
    local world, shift = self.rig:solve(pose)
    local smp = { ts = ts, mv = Anim.moveAt(clip, ts) }
    for _, s in ipairs(sides) do
      smp[s] = clip.foot and self.rig:footFor(world, shift, pose.Lift or 0, s) or self.rig:fistFor(world, shift, pose.Lift or 0, s)
    end
    samples[#samples + 1] = smp
    ts = ts + 1 / 60
  end
  local W = opts.width or 0.8
  local L = opts.life or 0.2
  local strokes = {}
  for _, s in ipairs(sides) do
    strokes[s] = Fx.trail({ width = W, life = L, filaments = opts.filaments or 2, color = opts.color })
  end
  self.sweep = { clip = clip, t1 = t1, samples = samples, idx = 1, sides = sides, strokes = strokes, segs = {}, hitFrom = 1, last = {} }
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
      local p = base * smp[side]
      s.strokes[side]:add(p, press)
      if s.last[side] then s.segs[#s.segs + 1] = { s.last[side], p, side } end
      s.last[side] = p
    end
    s.idx = s.idx + 1
  end
  if s.idx > n then
    for _, st in pairs(s.strokes) do st:finish(3) end
    self.lastSweep = s
    self.sweep = nil
  end
end

-- cibles touchées par les jointures depuis la dernière touche ; renvoie { {dummy, point de contact, côté} }
function H:sweepTargets(tol)
  local s = self.sweep or self.lastSweep
  local out = {}
  if not s then return out end
  for _, d in ipairs(self.env.dummies) do
    local c = d:chest()
    local best, bp, bs = 1e9, nil, 1
    for i = s.hitFrom, #s.segs do
      local g = s.segs[i]
      local dd = math.min(segDist(c, g[1], g[2]), segDist(d:head(), g[1], g[2]) + 0.4)
      if dd < best then best, bp, bs = dd, g[2], g[3] end
    end
    if best <= (tol or 2.8) then out[#out + 1] = { d, bp, bs } end
  end
  s.hitFrom = #s.segs + 1
  return out
end

------------------------------------------------------------------ impact
-- cfg : dmg, force, launch, hs, kind, star, ring, lines, shake, crit, up ; side = poing qui frappe
function H:strike(d, cfg, fistPos, side, power)
  power = power or 1
  local dir = flat(d.pos - self.pos)
  if dir.Magnitude < 0.1 then dir = self:forward() end
  dir = dir.Unit
  -- point de contact : à la surface de la cible, côté du poing
  local c = cfg.up and d:head() or d:chest()
  local toFist = (fistPos or (c - dir)) - c
  local at = c + (toFist.Magnitude > 0.01 and toFist.Unit or -dir) * 0.85
  local crit = cfg.crit or Util.chance(0.12)
  local dmg = math.floor(cfg.dmg * power * Util.rand(0.92, 1.08) * (crit and 1.5 or 1))
  -- hook : la cible tourne dans le sens du poing ; sinon le côté du poing
  local turn = (cfg.kind == "side") and -side or side
  d:hit(dir, { force = cfg.force * power, launch = cfg.launch, kind = cfg.kind, side = turn, dmg = dmg, spin = cfg.up and -220 or 0, floor = cfg.floor, kneel = cfg.kneel, standUp = cfg.standUp })
  -- 1) arrêt sur image : héros et cible figés ensemble (le coup « rentre »)
  d.freeze = cfg.hs
  self.player:hitstop(cfg.hs)
  if cfg.fin then
    -- temps fort : après l'arrêt sur image, 0,25 s de ralenti (la cible part lentement, puis tout reprend)
    self.slowDelay, self.slowT = cfg.hs, SLOW_T
    if self.env.cam then self.env.cam.punchFov(-9, 0.5) end
  end
  -- 2) effets du contact, tous plus courts que 0,2 s, l'or est la seule couleur
  Fx.flash(at, 0.5 * power, 1.4 * power, 0.07, K.white)
  Fx.star(at, cfg.star * (0.8 + 0.2 * power), K.gold, 0.1 + 0.02 * power)
  Fx.sparks(at, (cfg.up and V3(0, 1, 0) or dir) + V3(0, 0.35, 0), math.floor(6 + 4 * power), 18 + 6 * power)
  if cfg.ring > 0 then
    local nrm = cfg.up and V3(0, 1, 0) or ((cfg.kind == "side") and (dir + self:right() * side * 0.8) or dir)
    Fx.ring(at, nrm, 0.3, cfg.ring * (0.8 + 0.2 * power), 0.16, 0.22 + 0.08 * power)
  end
  if cfg.lines > 0 then
    local ld = cfg.up and V3(0, 1, 0) or dir
    Fx.speedLines(at - ld * 1.2, ld, cfg.lines, 3 + power * 1.5, 0.7, 0.16)
  end
  if cfg.fin then
    -- effets qui RESTENT : poussière qui retombe lentement, onde au sol, étoile un peu plus longue
    Fx.dust(d.pos + dir * 0.6, 10, 3.5, dir, 1.2)
    Fx.ring(V3(d.pos.X, 0.15, d.pos.Z), V3(0, 1, 0), 1, 6, 0.5, 0.35, K.dust)
    Fx.star(at, cfg.star * 1.3, K.gold, 0.18)
  else
    Fx.dust(d.pos + dir * 0.6, cfg.up and 4 or 2, 2, dir, 0.6)
  end
  local ui = self.env.ui
  if ui then ui.damage(at + V3(0, 1.2, 0), tostring(dmg), crit) end
  if self.env.cam then self.env.cam.shake(cfg.shake * power, 0.08 + 0.04 * power) end
  return at
end

function H:bumpCombo(n)
  self.hits = self.hits + n
  local st = STEP[self.combo]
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

-- allonge la poussée du clip pour atteindre la cible (rapprochement de 4 studs au plus)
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
  self.player:play(name, { fadeIn = fadeIn or 0.06, onMarker = onMarker, onDone = onDone })
  return clip
end

------------------------------------------------------------------ combo ×4, prolongé ×5 par la relance (Q)
-- 1-4 : combo de base. Après l'uppercut (4), Q relance : le clic suivant part sur 5-9 au lieu de revenir au jab.
function H:nextStep()
  if self.routeNext then
    local r = self.routeNext
    self.routeNext = nil
    return r
  end
  local c = self.combo
  if c == 4 and self.ext then return 5 end
  local st = STEP[c]
  return st and st.nxt or 1
end

function H:attack()
  local opener = (self.state == "release" or self.state == "clap") and self.routeNext
  if self.state == "free" or (self.state == "relance" or opener) and self.window then
    if self.state == "free" and self.expire <= 0 then self.combo = 0 self.ext = false self.routeNext = nil end
    self:startStep(self:nextStep())
  elseif self.state == "attack" or self.state == "relance" or opener then
    if self.window then self:startStep(self:nextStep()) else self.buffer = true end
  end
end

-- fenêtre d'enchaînement : juste après l'uppercut (fin de J4 + 0,7 s). Q, E ou F y ouvrent chacun une suite différente.
function H:canRoute()
  if self.combo ~= 4 or self.ext or self.routeNext then return false end
  return (self.state == "attack" and self.window) or (self.state == "free" and self.expire > 0)
end
function H:canRelance() return self.relanceCd <= 0 and self:canRoute() end

-- après le coup d'ouverture (chargé express ou fracas) : fenêtre de clic, puis la chaîne part
function H:routeWindow()
  self.window = true
  if self.buffer and self.routeNext then
    self.buffer = false
    self:startStep(self:nextStep())
  end
end

function H:relance()
  if not self:canRelance() then return false end
  self.state = "relance"
  self.ext = true
  self.relanceCd = RELANCE_CD
  self.window, self.buffer = false, false
  self.expire = 0
  self:endSweep()
  self:aim(12)
  self.curClip = nil
  self.player:play("Relance", { fadeIn = 0.05,
    onMarker = function(name)
      if name == "Clink" then
        local p = (self.rig:fistWorld(1) + self.rig:fistWorld(-1)) / 2
        Fx.star(p, 1.6, K.gold, 0.1)
        Fx.sparks(p, V3(0, 1, 0), 8, 12)
        Fx.ring(p, self:forward(), 0.2, 1.8, 0.14, 0.18)
        self.rig:setKnuckles(0.55)
        if self.env.ui then self.env.ui.combo(self.hits, "Relance !") end
        if self.env.cam then self.env.cam.shake(0.1, 0.08) end
      elseif name == "ComboWindow" then
        self.window = true
        if self.buffer then
          self.buffer = false
          self:startStep(5)
        end
      end
    end,
    onDone = function()
      if self.state == "relance" then
        self.state = "free"
        self.expire = 1.0
      end
    end })
  return true
end

function H:startStep(n)
  local cfg = STEP[n]
  local clip = Anim.Data.clips[cfg.clip]
  self.state = "attack"
  self.combo = n
  self.window, self.buffer = false, false
  self.expire = 0
  self:endSweep()
  if n == 1 then self.hits = 0 end
  if n < 5 then self.ext = (n == 4) and self.ext or false self.rig:setKnuckles(0) end
  if n >= 10 then self.rig:setKnuckles(0.35) end
  local _, dist = self:aim(12)
  self.reach = cfg.reach
  self:gapClose(clip, dist, 4)
  self:play(cfg.clip, function(name, mt) self:onMarker(name, n, mt) end, function()
    if self.state == "attack" and self.combo == n then
      self.state = "free"
      self.expire = 0.7
      if not cfg.nxt and n ~= 4 then self.ext = false self.rig:setKnuckles(0) end
    end
  end, n == 1 and 0.05 or 0.07)
end

function H:onMarker(name, n, mt)
  local cfg = STEP[n]
  local clip = Anim.Data.clips[cfg.clip]
  if name == "TrailOn" then
    -- largeur de ruban : la suite se resserre (1,1 -> 0,6) puis s'élargit sur le plaqueur
    self:startSweep(clip, mt, { width = WIDTH[n], life = (n >= 3) and 0.26 or 0.18, filaments = (n >= 3) and 3 or 2, color = (n >= 5) and K.gold2 or nil })
  elseif name == "TrailOff" then
    self:emitSweep(true)
  elseif name == "Hit" then
    self:emitSweep()
    local list = (clip.noTrail or clip.cone) and self:coneTargets(cfg) or self:sweepTargets(2.8)
    for _, h in ipairs(list) do self:strike(h[1], cfg, h[2], h[3]) end
    if #list > 0 then self:bumpCombo(#list) end
    if n == 16 then
      -- low kick : petite gerbe de poussière au pied d'appui de la cible, elle plie
      for _, h in ipairs(list) do Fx.dust(h[1].pos, 4, 2, self:forward(), 0.5) end
    elseif n == 19 then
      local fwd = self:forward()
      Fx.speedLines(self.rig:footWorld(1), fwd, 4, 5, 0.6, 0.18)
      if #list > 0 and self.env.cam then self.env.cam.punchFov(-7, 0.35) end
    end
    if n == 12 then
      -- bélier : la cible part loin en glissant ; double souffle et poussière derrière le Cogneur
      local fwd = self:forward()
      Fx.speedLines(self.rig:fistWorld(1), fwd, 3, 6, 0.6, 0.18)
      Fx.speedLines(self.rig:fistWorld(-1), fwd, 3, 6, 0.6, 0.18)
      Fx.dust(self:ground() - fwd * 1.5, 6, 2.5, -fwd, 0.7)
      if #list > 0 and self.env.cam then self.env.cam.punchFov(-7, 0.35) end
    elseif n == 15 and #list > 0 then
      if self.env.cam then self.env.cam.punchFov(-6, 0.3) end
    end
    if n == 4 then
      -- finisseur : le pied d'appui écrase le sol (poussière en anneau), rien de plus
      Fx.dust(self:ground() + self:forward() * 1.2, 6, 3, V3(0, 0, 0), 0.7)
      Fx.ring(self:ground() + V3(0, 0.15, 0), V3(0, 1, 0), 0.8, 4.2, 0.28, 0.3, K.dust)
      if #list > 0 and self.env.cam then self.env.cam.punchFov(-5, 0.3) end
    elseif #list == 0 then
      -- coup dans le vide : juste un souffle (on voit quand même la portée)
      Fx.speedLines(self.rig:fistWorld(clip.fist or 1), self:forward(), 2, 2.2, 0.4, 0.12, K.white)
    end
  elseif name == "Slam" then
    -- le crochet plaqueur touche le sol : cratère sobre (fissures, poussière en anneau, éclats), une seule fois
    local g = self:ground() + self:forward() * (self.reach or 3.6)
    Fx.cracks(g, 6, 8, 2.4)
    Fx.ring(g + V3(0, 0.15, 0), V3(0, 1, 0), 1, 7, 0.32, 0.45, K.dust)
    Fx.ring(g + V3(0, 0.2, 0), V3(0, 1, 0), 0.5, 3.6, 0.18, 0.3, K.gold2)
    Fx.dust(g, 12, 4, V3(0, 0, 0), 0.9)
    Fx.debris(g + V3(0, 0.4, 0), 10, 1)
    if self.env.cam then self.env.cam.shake(0.9, 0.3) self.env.cam.punchFov(-10, 0.4) end
    if self.env.ui then self.env.ui.flash(Color3.fromRGB(255, 244, 220), 0.18, 0.18) end
    if self.env.world then self.env.world.bloomPulse(1.4, 0.4) end
    self.rig:setKnuckles(0)
  elseif name == "Land" then
    Fx.dust(self:ground(), 3, 2, V3(0, 0, 0), 0.5)
  elseif name == "ComboWindow" then
    self.window = true
    if self.buffer then
      self.buffer = false
      self:startStep(self:nextStep())
    end
  end
end

-- cibles des coups sans traînée (genou, coup de tête) : cône étroit devant, contact au genou ou au front
function H:coneTargets(cfg)
  local out = {}
  local fwd = self:forward()
  local p
  if cfg.head then p = self.rig.parts.Head.Position
  elseif cfg.foot then p = self.rig:footWorld(1)
  elseif cfg.elbow then p = (self.rig.parts.RightLowerArm.CFrame * CFrame.new(0, 0.6, 0)).Position
  else p = (self.rig.parts.RightUpperLeg.CFrame * CFrame.new(0, -0.65, -0.4)).Position end
  for _, d in ipairs(self.env.dummies) do
    local to = flat(d.pos - self.pos)
    if to.Magnitude < (cfg.reach or 3.4) + 1.4 and to.Magnitude > 0.1 and to.Unit:Dot(fwd) > 0.55 then
      out[#out + 1] = { d, p, 1 }
    end
  end
  return out
end

------------------------------------------------------------------ coup chargé (E maintenu)
function H:chargeStart()
  -- juste après l'uppercut : E part tout de suite (chargé express, ~60 %) et ouvre l'enchaînement « Éclat »
  if self:canRoute() and self.cd.charge <= 0 then
    self:endSweep()
    self.state = "charge"
    self.charge = 0.66
    self.routeNext = 10
    self:chargeRelease()
    if self.env.ui then self.env.ui.combo(self.hits, "Éclat !") end
    return
  end
  if self.state ~= "free" or self.cd.charge > 0 then return end
  self.state = "charge"
  self.charge = 0
  self:endSweep()
  self:aim(14)
  self:play("Charge", nil, nil, 0.1)
  if self.env.ui then self.env.ui.cast("Coup chargé", 0) end
end

function H:chargeRelease()
  if self.state ~= "charge" then return end
  local k = math.clamp(self.charge / 1.1, 0, 1)
  self.state = "release"
  self.window, self.buffer = false, false
  self.cd.charge = CD.charge
  local _, dist = self:aim(16)
  local clip = Anim.Data.clips.ChargeRelease
  self.reach = 4.8
  self:gapClose(clip, dist, 3 + 4 * k)
  local power = 1 + 1.2 * k
  local cfg = { dmg = 160 + 260 * k, force = 16 + 14 * k, launch = 0, hs = 0.08 + 0.07 * k, kind = "gut", star = 2.6, ring = 3.0, lines = math.floor(4 + 6 * k), shake = 0.35, crit = k >= 0.99, fin = k >= 0.99 }
  -- en ouverture d'enchaînement, le chargé express ne repousse presque pas : la cible doit rester à portée du coude
  if self.routeNext then cfg.force = 5 cfg.hs = 0.09 end
  if self.env.ui then self.env.ui.cast(nil) end
  self:play("ChargeRelease", function(name, mt)
    if name == "TrailOn" then
      self:startSweep(clip, mt, { width = 1.0 + 0.5 * k, life = 0.28, filaments = 3 })
    elseif name == "TrailOff" then
      self:emitSweep(true)
    elseif name == "Hit" then
      self:emitSweep()
      self.rig:setKnuckles(0)
      local fwd = self:forward()
      -- souffle du coup : lignes de vitesse en cône devant (même sans cible : la portée se lit)
      Fx.speedLines(self.rig:fistWorld(1), fwd, cfg.lines, 5 + 4 * k, 1.2 + k, 0.2)
      local list = self:sweepTargets(3.2)
      for _, h in ipairs(list) do self:strike(h[1], cfg, h[2], 1, power) end
      if #list > 0 then self:bumpCombo(#list) end
      Fx.dust(self:ground() - fwd * 1.5, 5, 2.5, -fwd, 0.7)
      if k >= 0.99 then
        Fx.cracks(self:ground() + fwd * 0.5, 3.5, 5, 1.6)
        if self.env.cam then self.env.cam.punchFov(-8, 0.35) end
      end
    elseif name == "ComboWindow" then
      self:routeWindow()
    end
  end, function() if self.state == "release" then self.state = "free" self.expire = self.routeNext and 0.9 or 0 end end, 0.03)
end

------------------------------------------------------------------ fracas (F) : attire gauche et droite, poings qui se rejoignent
function H:clap()
  local route = self:canRoute()
  if (self.state ~= "free" and not route) or self.cd.clap > 0 then return end
  -- juste après l'uppercut : le fracas ouvre l'enchaînement « Étau » (la cible attirée reste collée)
  self.routeNext = route and 13 or nil
  if route and self.env.ui then self.env.ui.combo(self.hits, "Étau !") end
  self.window, self.buffer = false, false
  self.state = "clap"
  self.cd.clap = CD.clap
  self:endSweep()
  local clip = Anim.Data.clips.Clap
  -- pas de visée : le fracas prend ce qui est à gauche ET à droite, on garde l'orientation du joueur
  self.moveK = 1
  local grabbed = {}
  self:play("Clap", function(name, mt)
    if name == "TrailOn" then
      self:startSweep(clip, mt, { width = 0.8, life = 0.24, filaments = 2 })
    elseif name == "TrailOff" then
      self:emitSweep(true)
    elseif name == "Pull" then
      local fwd, rt = self:forward(), self:right()
      local meet = self.pos + fwd * 3.4
      for _, d in ipairs(self.env.dummies) do
        local to = flat(d.pos - self.pos)
        if to.Magnitude < 11 and to.Magnitude > 0.1 and to.Unit:Dot(fwd) > -0.3 then
          local s = (to:Dot(rt) >= 0) and 1 or -1
          d:pull(meet + rt * s * 1.6, 0.1)
          grabbed[#grabbed + 1] = { d, s }
          Fx.speedLines(d:chest(), -rt * s, 2, 2.5, 0.5, 0.12)
        end
      end
    elseif name == "Hit" then
      self:emitSweep()
      local meet = (self.rig:fistWorld(1) + self.rig:fistWorld(-1)) / 2
      local cfg = { dmg = 90, force = 4, launch = 0, hs = 0.09, kind = "side", star = 2.8, ring = 3.2, lines = 0, shake = 0.4, crit = false }
      for _, g in ipairs(grabbed) do self:strike(g[1], cfg, meet, -g[2]) end
      if #grabbed > 0 then self:bumpCombo(#grabbed) end
      Fx.star(meet, 2.2, K.gold, 0.12)
      Fx.ring(meet, self:forward(), 0.3, 3.0, 0.18, 0.3)
      Fx.sparks(meet, V3(0, 1, 0), 10, 16)
      if self.env.cam then self.env.cam.shake(0.3, 0.12) end
    elseif name == "ComboWindow" then
      self:routeWindow()
    end
  end, function() if self.state == "clap" then self.state = "free" self.expire = self.routeNext and 0.9 or 0 end end, 0.06)
end

------------------------------------------------------------------ esquive (Espace)
function H:dodge(mv)
  -- juste après l'uppercut, Espace ne fait pas d'esquive : il lance le low kick et ouvre l'enchaînement « Fauche »
  if self:canRoute() then
    if self.env.ui then self.env.ui.combo(self.hits, "Fauche !") end
    self:startStep(16)
    return
  end
  local can = self.state == "free" or (self.state == "attack" and self.window)
  if not can or self.cd.dodge > 0 then return end
  self.cd.dodge = CD.dodge
  self:endSweep()
  self.state = "dodge"
  local dir = (mv and mv.Magnitude > 0.1) and flat(mv).Unit or -self:forward()
  if dir:Dot(self:forward()) > -0.5 then self.yaw = yawOf(dir) end
  local from = self.pos
  local to = from + dir * 9
  self.rig:ghost(K.dust2, 0.25, 0.55)
  Fx.dust(self:ground(), 3, 1.8, -dir, 0.5)
  self.curClip = nil
  self.player:play("Dodge", { fadeIn = 0.04, onDone = function() if self.state == "dodge" then self.state = "free" end end })
  Util.over(0.26, function(a)
    self.pos = from:Lerp(to, Util.outCubic(a))
  end, function() Fx.dust(self:ground(), 2, 1.4, dir, 0.4) end)
  Util.later(0.1, function() self.rig:ghost(K.dust2, 0.2, 0.65) end)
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
  if self.relanceCd > 0 then self.relanceCd = math.max(0, self.relanceCd - dt) end
  -- la case Q n'est « allumée » que pendant la fenêtre après l'uppercut
  self.cd.relance = self:canRelance() and 0 or 1
  if self.env.ui and self.env.ui.hint then
    self.env.ui.hint(self:canRoute() and "Q : relance   ·   E : éclat   ·   F : étau   ·   Espace : fauche" or nil)
  end
  for k, v in pairs(self.cd) do
    if v > 0 and k ~= "relance" then self.cd[k] = math.max(0, v - dt) end
    if self.env.ui then self.env.ui.cooldown(k, self.cd[k] / CD[k]) end
  end
  if self.expire > 0 then
    self.expire = self.expire - dt
    if self.expire <= 0 then
      self.combo = 0
      self.routeNext = nil
      if self.ext then self.ext = false self.rig:setKnuckles(0) end
    end
  end
  local moving = mv.Magnitude > 0.1
  if self.state == "free" then
    local want = moving and (mv.Unit * math.min(1, mv.Magnitude) * SPEED) or V3(0, 0, 0)
    self.vel = self.vel:Lerp(want, math.min(1, dt * (moving and 10 or 8)))
    self.pos = self.pos + self.vel * dt
    if moving then self.yaw = self.yaw + angDiff(self.yaw, yawOf(mv)) * math.min(1, dt * 12) end
  else
    self.vel = self.vel * math.max(0, 1 - 10 * dt)
  end
  if self.state == "charge" then
    -- charge : jointures qui chauffent, étincelles qui convergent, barre d'incantation ; relâche auto au bout de 1,4 s
    self.charge = self.charge + dt
    local k = math.clamp(self.charge / 1.1, 0, 1)
    self.rig:setKnuckles(k, 1)
    if self.env.ui then self.env.ui.cast("Coup chargé", k) end
    self.gatherT = self.gatherT - dt
    if self.gatherT <= 0 then
      self.gatherT = 0.09
      Fx.gather(self.rig:fistWorld(1), 2.2 - 0.8 * k, 2 + math.floor(3 * k), k >= 1 and K.white or K.gold2)
    end
    if k >= 1 and not self.fullFlash then
      self.fullFlash = true
      Fx.star(self.rig:fistWorld(1), 1.4, K.gold, 0.12)
      if self.env.cam then self.env.cam.shake(0.08, 0.1) end
    end
    if self.charge >= 1.4 then self:chargeRelease() end
  else
    self.fullFlash = false
  end
  if self.curClip and (self.state == "attack" or self.state == "release" or self.state == "clap") and self.player.clip == self.curClip then
    self:pushRoot(self.curClip)
  end
  -- collision simple avec les mannequins : on ne les traverse pas
  for _, d in ipairs(self.env.dummies) do
    local to = flat(self.pos - d.pos)
    local m = to.Magnitude
    if m < 3.0 and not d:isAirborne() then
      self.pos = flat(d.pos) + (m > 0.01 and to.Unit or -self:forward()) * 3.0 + V3(0, self.pos.Y, 0)
    end
  end
  local r = flat(self.pos).Magnitude
  if r > ARENA then self.pos = flat(self.pos).Unit * ARENA end
  -- pose
  local speed = flat(self.vel).Magnitude
  self.moveBlend = self.moveBlend + ((speed > 3 and 1 or 0) - self.moveBlend) * math.min(1, dt * 10)
  self.phase = self.phase + dt * (6 + speed * 0.42)
  local idle = Anim.idlePose(t)
  local loco = (self.moveBlend > 0.02) and Anim.blend(idle, Anim.runPose(self.phase, math.min(1, speed / SPEED)), self.moveBlend) or idle
  local out = self.player:update(dt, loco)
  self.rig.snap = true
  self.rig.lift = self.h
  self.rig:setGround(self.pos, self.yaw)
  self.rig:applyPose(out)
  self.rig:updateChains(math.min(dt, 1 / 30))
  self:emitSweep()
end

return H
