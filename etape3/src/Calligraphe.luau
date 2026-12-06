-- Calligraphe : le sabreur jouable. Machine à états (free / attack / alpha / iai / awaken / enso).
-- Le principe central : le PINCEAU SUIT LA LAME. Au marqueur TrailOn, on échantillonne le clip (90 Hz) avec la même FK
-- que le corps et on pose les traits d'encre exactement là où passe la lame (pas de croissant plaqué à la main :
-- l'arc dessiné ne peut pas être désaligné). La détection de touche utilise ces mêmes points.
local Util = require(script.Parent.Util)
local Rig = require(script.Parent.Rig)
local Anim = require(script.Parent.Anim)
local Ink = require(script.Parent.Ink)
local N = Util.N
local V3 = Vector3.new
local K = Ink.COL

local H = {}
H.__index = H

local SPEED, GRAVITY, JUMP, ARENA = 26, 120, 50, 88
local AWAKE_TIME = 25

-- une ligne par coup : chaque palier est plus grand et visiblement différent (forme de la marque, couches, sol)
local STEP = {
  { clip = "A1", power = 1.2, dmg = 180, force = 16, launch = 0, hs = 0.06, width = 2.4, life = 0.55, mark = "diag" },
  { clip = "A2", power = 1.7, dmg = 240, force = 8, launch = 30, hs = 0.07, width = 2.6, life = 0.6, mark = "x", float = 0.5 },
  { clip = "A3", power = 1.4, dmg = 150, force = 6, launch = 16, hs = 0.045, width = 2.9, life = 0.75, mark = "ring", float = 0.4 },
  { clip = "A4", power = 2.8, dmg = 460, force = 38, launch = 6, hs = 0.11, width = 2.2, life = 0.6, mark = "pierce" },
  { clip = "A5", power = 4.6, dmg = 1200, force = 30, launch = 48, hs = 0.15, width = 3.8, life = 0.9, mark = "crater" },
}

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

------------------------------------------------------------------ pinceau compagnon
local function buildBrush(parent)
  local C = Color3.fromRGB
  local folder = N("Model", { Name = "Pinceau" }, parent)
  local list = {}
  local function piece(name, size, y, color, mat, shape)
    local p = N("Part", { Name = name, Size = size, Anchored = true, CanCollide = false, CanQuery = false, CanTouch = false, CastShadow = false,
      Material = mat or Enum.Material.SmoothPlastic, Color = color }, folder)
    if shape then p.Shape = shape end
    list[#list + 1] = { p = p, off = CFrame.new(0, y, 0) }
    return p
  end
  piece("Manche", V3(0.38, 3.2, 0.38), 1.4, C(26, 22, 30))
  for _, y in ipairs({ 0.4, 1.4, 2.6 }) do piece("Bague", V3(0.44, 0.12, 0.44), y, Rig.COL.gold) end
  piece("Cordon", V3(0.5, 0.14, 0.5), 3.06, Rig.COL.ember, Enum.Material.Neon)
  piece("Virole", V3(0.64, 0.5, 0.64), -0.42, Rig.COL.gold)
  piece("Touffe", V3(0.86, 0.86, 0.86), -0.95, K.ink, nil, Enum.PartType.Ball)
  piece("Poils", V3(0.5, 0.9, 0.5), -1.55, K.ink)
  local tip = piece("Pointe", V3(0.26, 0.5, 0.26), -2.1, K.ink)
  return { folder = folder, list = list, tip = tip, pos = V3(0, 6, 0) }
end

------------------------------------------------------------------ construction
function H.new(env)
  local self = setmetatable({}, H)
  self.env = env
  self.rig = Rig.build({ name = "Calligraphe", kind = "calli" })
  self.player = Anim.newPlayer(self.rig)
  self.pos = V3(0, 0, 22)
  self.yaw = 0
  self.vel = V3(0, 0, 0)
  self.h, self.vy, self.float = 0, 0, 0
  self.state = "free"
  self.combo, self.expire, self.hits = 0, 0, 0
  self.window, self.buffer = false, false
  self.moveD, self.moveK = 0, 1
  self.phase, self.moveBlend, self.ghostT = 0, 0, 0
  self.awakened, self.awakeT = false, 0
  self.t = 0
  self.brush = buildBrush(workspace)
  self.rig:setGround(self.pos, self.yaw)
  self.rig:applyPose(Anim.idlePose(0), true)
  self.rig:resetChains()
  return self
end

function H:forward() return V3(-math.sin(self.yaw), 0, -math.cos(self.yaw)) end
function H:ground() return V3(self.pos.X, 0, self.pos.Z) end
function H:center() return self.pos + V3(0, 3.6 + self.h, 0) end

function H:nearest(maxDist, from)
  local best, bd = nil, maxDist
  from = from or self.pos
  for _, d in ipairs(self.env.dummies) do
    local dist = flat(d.pos - from).Magnitude
    if dist < bd then best, bd = d, dist end
  end
  return best, bd
end
function H:aim(maxDist)
  local t, dist = self:nearest(maxDist or 34)
  if t then
    local d = flat(t.pos - self.pos)
    if d.Magnitude > 0.1 then self.yaw = yawOf(d) end
  end
  return t, dist
end

------------------------------------------------------------------ le pinceau suit la lame
function H:endSweep()
  if self.sweep then self:emitSweep(true) end
  self.sweep = nil
end

function H:startSweep(clip, t0, opts)
  opts = opts or {}
  self:endSweep()
  local t1 = Anim.marker(clip, "TrailOff") or (t0 + 0.2)
  local samples = {}
  local ts = t0
  local saveSnap = self.rig.snap
  while ts <= t1 + 1e-6 do
    local pose = Anim.sample(clip, ts)
    local world, shift = self.rig:solve(pose)
    local lift = pose.Lift or 0
    samples[#samples + 1] = { ts = ts,
      mid = self.rig:bladeFor(world, shift, lift, 0.78), inner = self.rig:bladeFor(world, shift, lift, 0.4),
      tip = self.rig:bladeFor(world, shift, lift, 1.05), base = self.rig:bladeFor(world, shift, lift, 0.15) }
    ts = ts + 1 / 60
  end
  self.rig.snap = saveSnap
  local aw = self.awakened
  local W = (opts.width or 2.4) * (aw and 1.35 or 1)
  local L = (opts.life or 0.6) * (aw and 1.2 or 1)
  self.sweep = {
    clip = clip, t1 = t1, samples = samples, idx = 1, hitFrom = 1, hitSegs = {},
    main = Ink.stroke({ width = W, life = L, core = aw and K.emberHot or (opts.core and K.ember or nil), coreScale = 0.16, glow = aw, strands = 4 }),
    inner = Ink.stroke({ width = W * 0.32, life = L * 0.7, wash = false, strands = 2 }),
    edge = Ink.stroke({ width = W * 0.2, life = L * 0.8, wash = false, strands = 1, color = aw and K.ember or K.ink2 }),
  }
end

function H:emitSweep(force)
  local s = self.sweep
  if not s then return end
  local now = self.player:progress()
  local base = self.rig.cf * CFrame.new(0, self.h, 0)
  local n = #s.samples
  while s.idx <= n and (force or s.samples[s.idx].ts <= now + 1e-4) do
    local smp = s.samples[s.idx]
    local u = (s.idx - 1) / math.max(1, n - 1)
    local press = 0.25 + 0.85 * math.sin(math.pi * math.clamp(u, 0.03, 0.97)) ^ 0.7
    local mid, inner, tip, b0 = base * smp.mid, base * smp.inner, base * smp.tip, base * smp.base
    s.main:add(mid, press)
    s.inner:add(inner, press)
    s.edge:add(tip, press)
    s.hitSegs[#s.hitSegs + 1] = { b0, tip }
    s.idx = s.idx + 1
  end
  if s.idx > n then
    s.main:finish(5) s.inner:finish(3) s.edge:finish(3)
    self.lastSweep = s
    self.sweep = nil
  end
end

-- cibles touchées par la lame depuis la dernière touche (mêmes points que l'encre)
function H:sweepTargets(tol)
  local s = self.sweep or self.lastSweep
  local segs = s and s.hitSegs or {}
  local from = s and s.hitFrom or 1
  local out = {}
  for _, d in ipairs(self.env.dummies) do
    local c = d:chest()
    local best = 1e9
    for i = from, #segs do
      local dd = segDist(c, segs[i][1], segs[i][2])
      if dd < best then best = dd end
    end
    if best <= (tol or 3.2) then out[#out + 1] = d end
  end
  if s then s.hitFrom = #segs + 1 end
  return out
end

------------------------------------------------------------------ impacts
function H:strike(d, step, dir)
  local cfg = type(step) == "table" and step or STEP[step]
  local aw = self.awakened
  local power = cfg.power + (aw and 1 or 0)
  dir = dir or flat(d.pos - self.pos)
  if dir.Magnitude < 0.1 then dir = self:forward() end
  dir = dir.Unit
  d:hit(dir, cfg.force, cfg.launch, aw and K.ember or K.red, cfg.float)
  d.freeze = cfg.hs
  self.player:hitstop(cfg.hs)
  local at = d:chest()
  local s = 1 + power * 0.18
  local mark = cfg.mark
  local core = aw and K.emberHot or K.ember
  -- t = 0 : flash bref (la plus grande chose à l'écran), blanc chaud puis braise
  Util.flash(CFrame.new(at), 1.2 + power, 0.4, 0.09, K.white)
  Util.flash(CFrame.new(at), 0.6, 2.5 + power * 1.4, 0.18, K.ember, 0.02)
  -- +0,02 s : la marque d'encre (forme différente à chaque palier)
  Util.later(0.02, function()
    if mark == "diag" then
      Ink.cut(at, 7 * s, Util.rand(0.5, 0.9), { width = 1.1 * s, core = core, glow = aw })
    elseif mark == "x" then
      Ink.cut(at, 7.5 * s, 0.7, { width = 1.1 * s, core = core, glow = aw })
      Util.later(0.05, function() Ink.cut(at, 7.5 * s, -0.7, { width = 1.1 * s, core = core, glow = aw }) end)
    elseif mark == "ring" then
      Ink.cut(at, 5.5 * s, Util.rand(-1.4, 1.4), { width = 0.9 * s, core = core, glow = aw, dur = 0.04 })
    elseif mark == "pierce" then
      Ink.path({ at - dir * 6, at + dir * 12 }, { width = 1.4 * s, life = 0.7, core = core, glow = aw, strands = 5, spacing = 0.8 }, 0.07)
      Ink.path({ at - dir * 3 + V3(0, 1.2, 0), at + dir * 9 + V3(0, 1.6, 0) }, { width = 0.35 * s, life = 0.5, wash = false, strands = 2, spacing = 0.8 }, 0.06)
    elseif mark == "crater" then
      Ink.cut(at + V3(0, 2, 0), 18, Util.rand(-0.15, 0.15), { width = 2.2 * s, core = core, glow = aw, dur = 0.08, life = 0.9 })
    end
  end)
  Ink.droplets(at, math.floor(5 + power * 3), 16 + power * 4, { dir = dir, emberP = aw and 0.35 or 0.05 })
  Ink.splat(V3(d.pos.X, 0, d.pos.Z) + dir * 1.5, 1.6 + power * 0.7, { dir = dir, ember = aw })
  if aw then Ink.flames(at, power * 0.5, 0.6) end
  if self.env.ui then self.env.ui.damage(at + V3(0, 1.5, 0), tostring(math.floor(cfg.dmg * (aw and 1.5 or 1) * Util.rand(0.9, 1.1))), aw, power >= 3) end
  if self.env.cam then self.env.cam.shake(0.2 + power * 0.18, 0.1 + power * 0.03) end
end

function H:bumpCombo(n, step)
  self.hits = self.hits + n
  if self.env.ui then self.env.ui.combo(self.hits, step, self.awakened) end
end

function H:inkGhost(life)
  if self.awakened then self.rig:ghost(K.ember, life or 0.3, 0.55, Enum.Material.Neon)
  else self.rig:ghost(K.ink, life or 0.3, 0.45, Enum.Material.SmoothPlastic) end
end

------------------------------------------------------------------ racine
function H:pushRoot(clip)
  local d = Anim.moveAt(clip, self.player:progress()) * self.moveK
  local delta = d - self.moveD
  self.moveD = d
  if delta == 0 then return end
  local step = delta
  if not self.passThrough and delta > 0 then
    local t = self:nearest(40)
    if t then
      local to = flat(t.pos - self.pos)
      if to.Magnitude > 0.01 and to.Unit:Dot(self:forward()) > 0.5 then step = math.min(delta, math.max(0, to.Magnitude - 3.4)) end
    end
  end
  self.pos = self.pos + self:forward() * step
end

------------------------------------------------------------------ combo ×5
function H:attack()
  if self.state == "free" then
    if self.expire <= 0 then self.combo = 0 end
    self:startStep(self.combo % 5 + 1)
  elseif self.state == "attack" then
    if self.window then self:startStep(self.combo % 5 + 1) else self.buffer = true end
  end
end

function H:startStep(n)
  local cfg = STEP[n]
  local clip = Anim.Data.clips[cfg.clip]
  self.state = "attack"
  self.combo = n
  self.window, self.buffer = false, false
  self.moveD, self.expire = 0, 0
  self:endSweep()
  if n == 1 then self.hits = 0 end
  local t, dist = self:aim(34)
  -- rapprochement : la poussée du clip est allongée pour atteindre la cible (portée de lame ≈ 8 studs)
  local total = Anim.moveAt(clip, clip.length)
  self.moveK = 1
  if t and total > 0 then
    local extra = math.clamp(dist - 7, 0, 12)
    self.moveK = (total + extra) / total
  end
  self.curClip = clip
  self.player:play(cfg.clip, {
    fadeIn = 0.07,
    onMarker = function(name, mt) self:onMarker(name, n, mt) end,
    onDone = function()
      if self.state == "attack" and self.combo == n then
        self.state = "free"
        self.expire = 0.6
      end
    end,
  })
  if n >= 3 then self:inkGhost(0.35) end
end

function H:onMarker(name, n, mt)
  local cfg = STEP[n]
  local clip = Anim.Data.clips[cfg.clip]
  local aw = self.awakened
  if name == "TrailOn" then
    self:startSweep(clip, mt, { width = cfg.width, life = cfg.life, core = n >= 4 })
  elseif name == "TrailOff" then
    self:emitSweep(true)
  elseif name == "Hit" then
    self:emitSweep()
    local list = self:sweepTargets(n == 4 and 4 or 3.4)
    for _, d in ipairs(list) do self:strike(d, n) end
    if #list > 0 then self:bumpCombo(#list, n) end
    local g = self:ground() + self:forward() * 4.5
    if n == 4 then
      if self.env.cam then self.env.cam.punchFov(9, 0.35) end
      Ink.droplets(self:center() + self:forward() * 6, 10, 26, { dir = self:forward() * 2, emberP = aw and 0.4 or 0.1 })
    elseif n == 5 then
      Ink.splat(g, 9, { n = 16, ember = aw, life = 9 })
      Ink.rings(g, 6, 20, 3, { core = aw and K.ember or nil, width = 1.6 })
      Ink.droplets(g + V3(0, 1, 0), 22, 34, { emberP = aw and 0.4 or 0.1, size = 1.4 })
      Ink.seal(g + V3(2.5, 0, 2.5), "破", 6, { ground = true, life = 3, yaw = self.yaw })
      if self.env.world then self.env.world.bloomPulse(2.2, 0.6) end
      if self.env.cam then self.env.cam.punchFov(16, 0.5) self.env.cam.shake(1.4, 0.45) end
      if self.env.ui then self.env.ui.flash(aw and K.emberHot or K.white, 0.3, 0.45) end
      if aw then
        Ink.flames(g, 4, 1.0)
        self:summonDragon(self.pos + V3(0, 24, 0) - self:forward() * 10, g)
      end
    end
  elseif name == "Land" then
    Ink.splat(self:ground(), 3.5, { n = 8, ember = aw })
    Ink.rings(self:ground(), 3, 9, 2, { width = 0.9 })
  elseif name == "ComboWindow" then
    self.window = true
    if self.buffer then
      self.buffer = false
      self:startStep(n % 5 + 1)
    end
  end
end

------------------------------------------------------------------ dragon d'encre (éveil)
function H:summonDragon(from, to, onDone)
  local mid = (from + to) / 2 + V3(0, 10, 0)
  local side = self:forward():Cross(V3(0, 1, 0)) * 14
  Ink.dragon(function(u)
    local a = from:Lerp(mid + side, u)
    local b = (mid + side):Lerp(to, u)
    return a:Lerp(b, u) + V3(0, math.sin(u * math.pi * 3) * 1.5, 0)
  end, 0.7, { scale = 1.2, glow = true, life = 0.8, onDone = function(p)
    Ink.flames(p, 5, 1.0)
    Ink.splat(V3(p.X, 0, p.Z), 7, { n = 12, ember = true })
    Ink.droplets(p + V3(0, 1, 0), 16, 30, { emberP = 0.5 })
    if self.env.cam then self.env.cam.shake(1.2, 0.4) end
    if onDone then onDone() end
  end })
end

------------------------------------------------------------------ E : FRAPPE ALPHA
-- Le sabreur devient encre : il disparaît, réapparaît tout autour de la cible (et des voisines), tranche, recommence,
-- puis tombe du ciel. Mi-invisible : silhouette d'encre translucide, néon allumé, traînée entre chaque saut.
function H:alpha()
  if self.state ~= "free" then return end
  local main = self:nearest(42)
  self.state = "alpha"
  self.hits = 0
  self:endSweep()
  local aw = self.awakened
  local center = main and main.pos or (self.pos + self:forward() * 10)
  Ink.vanish(self:center())
  self:inkGhost(0.4)
  self.rig:setInk(0.9)
  local n = aw and 11 or 8
  local i = 0
  local base = math.atan2(self.pos.Z - center.Z, self.pos.X - center.X)
  local function finale()
    local tgt = main
    local c = tgt and tgt.pos or center
    local from = self:center()
    self.pos = V3(c.X, 0, c.Z) + self:forward() * -1.5
    self.h, self.vy, self.float = 13, -40, 0
    self.rig:resetChains()
    Ink.streak(from, self:center(), { width = 1.2, core = aw and K.ember or nil })
    Ink.appear(self:center(), self:ground())
    self.player:play("Plongee", {
      fadeIn = 0.02,
      onMarker = function()
        if tgt then self:strike(tgt, { power = 3.6, dmg = 900, force = 10, launch = 40, hs = 0.14, mark = "crater" }, V3(0, 0, 0) + self:forward()) self:bumpCombo(1, 5) end
        local g = self:ground()
        Ink.splat(g, 10, { n = 16, ember = aw, life = 9 })
        Ink.rings(g, 5, 18, 3, { core = aw and K.ember or nil })
        Ink.seal(g + V3(3, 0, -2), "斬", 6.5, { ground = true, life = 3 })
        if self.env.cam then self.env.cam.shake(1.5, 0.5) self.env.cam.punchFov(14, 0.5) end
        if self.env.world then self.env.world.bloomPulse(2.4, 0.6) end
        if aw then Ink.flames(g, 4, 1) self:summonDragon(g + V3(0, 30, 0) + self:forward() * 18, g + self:forward() * 2) end
        Util.later(0.25, function() self.rig:setInk(0) Ink.vanish(self:center()) end)
      end,
      onDone = function() if self.state == "alpha" then self.state = "free" end end,
    })
  end
  local function blink()
    if self.state ~= "alpha" then return end
    i = i + 1
    if i > n then return finale() end
    -- cible de ce saut : la principale, ou une voisine proche (rebond entre adversaires)
    local tgt = main
    if main and i % 3 == 2 then
      local other = nil
      for _, d in ipairs(self.env.dummies) do
        if d ~= main and flat(d.pos - main.pos).Magnitude < 18 then other = other or d end
      end
      tgt = other or main
    end
    local c = tgt and tgt.pos or center
    local a = base + i * 2.4 + Util.rand(-0.3, 0.3)
    local r = 5.2 + (i % 2) * 1.2
    local from = self:center()
    self.pos = V3(c.X + math.cos(a) * r, 0, c.Z + math.sin(a) * r)
    self.yaw = yawOf(flat(c - self.pos))
    self.h = (i % 3 == 0) and 3.5 or 0
    self.vy, self.float = 0, 0.3
    self.rig:resetChains()
    Ink.streak(from, self:center(), { width = 0.8 + i * 0.05, core = aw and K.ember or nil })
    Ink.appear(self:center(), self:ground())
    self:inkGhost(0.25)
    local clipName = ({ "Eclair1", "Eclair2", "Eclair3" })[(i - 1) % 3 + 1]
    local clip = Anim.Data.clips[clipName]
    self.player:play(clipName, {
      fadeIn = 0.01,
      onMarker = function(name, mt)
        if name == "TrailOn" then self:startSweep(clip, mt, { width = 2.0 + i * 0.08, life = 0.45, core = true })
        elseif name == "TrailOff" then self:emitSweep(true)
        elseif name == "Hit" then
          self:emitSweep()
          local list = self:sweepTargets(3.6)
          if #list == 0 and tgt then list = { tgt } end
          for _, d in ipairs(list) do self:strike(d, { power = 1.2 + i * 0.12, dmg = 110, force = 2, launch = (i == 1) and 22 or 4, hs = 0.03, mark = (i % 2 == 0) and "x" or "diag", float = 0.6 }) end
          self:bumpCombo(#list, math.min(4, 1 + math.floor(i / 3)))
        end
      end,
    })
    Util.later(math.max(0.15, 0.3 - i * 0.017), blink)
  end
  Util.later(0.12, blink)
end

------------------------------------------------------------------ F : TRAIT UNIQUE (iaido)
function H:iai()
  if self.state ~= "free" then return end
  self.state = "iai"
  self:endSweep()
  self:aim(40)
  self.moveD, self.moveK = 0, 1
  self.passThrough = true
  local aw = self.awakened
  local clip = Anim.Data.clips.Iai
  self.curClip = clip
  local start, crossed
  -- charge : l'encre monte du sol pendant la garde
  Ink.splat(self:ground(), 4, { n = 6 })
  self.player:play("Iai", {
    onMarker = function(name, mt)
      if name == "TrailOn" then
        self:startSweep(clip, mt, { width = 2.6, life = 1.6, core = true })
      elseif name == "Dash" then
        start = self:center()
        if self.env.cam then self.env.cam.punchFov(18, 0.4) end
        for k = 1, 5 do Util.later(k * 0.022, function() self:inkGhost(0.5) end) end
        Util.later(0.13, function()
          local stop = self:center()
          local dir = flat(stop - start)
          -- un seul trait horizontal géant (« 一 ») le long du passage, et son ombre au sol
          Ink.path({ start - dir.Unit * 2, stop + dir.Unit * 3 }, { width = 3.4, life = 2.2, core = aw and K.emberHot or K.ember, coreScale = 0.1, glow = aw, strands = 8, spacing = 0.9 }, 0.05)
          Ink.path({ V3(start.X, 0.3, start.Z), V3(stop.X, 0.3, stop.Z) }, { width = 1.6, life = 2.6, strands = 5, spacing = 1.2 }, 0.06)
          crossed = {}
          for _, d in ipairs(self.env.dummies) do
            if segDist(d:chest(), start, stop) < 5 then
              crossed[#crossed + 1] = d
              d.freeze = 0.9
            end
          end
          if self.env.world then self.env.world.grade("freeze", 0.08) end
          if self.env.ui then self.env.ui.flash(K.white, 0.2, 0.35) end
        end)
      elseif name == "Sheathe" then
        if self.env.world then self.env.world.grade("normal", 0.35) end
        for k, d in ipairs(crossed or {}) do
          Util.later((k - 1) * 0.06, function()
            self:strike(d, { power = 3.4, dmg = 950, force = 14, launch = 36, hs = 0.06, mark = "crater" })
            Ink.flames(d:chest(), aw and 4 or 2.4, 0.9)
          end)
        end
        if crossed and #crossed > 0 then self:bumpCombo(#crossed, 4) end
        if self.env.cam then self.env.cam.shake(1.1, 0.4) end
        if self.env.ui then self.env.ui.title("一", "TRAIT UNIQUE", "刀") end
      end
    end,
    onDone = function()
      self.passThrough = false
      if self.state == "iai" then self.state = "free" end
    end,
  })
end

------------------------------------------------------------------ R : ÉVEIL (3 phases)
-- 1. Recueillement : genou à terre, le monde perd ses couleurs, l'encre monte en spirales.
-- 2. Le trait : le pinceau peint 永 dans le ciel, trait après trait.
-- 3. Embrasement : l'idéogramme prend feu, un dragon d'encre en sort, plonge dans la lame ; le sabreur se dresse.
function H:awaken()
  if self.state ~= "free" then return end
  self.state = "awaken"
  self:endSweep()
  local env = self.env
  local fwd = self:forward()
  local g = self:ground()
  local t0 = os.clock()
  -- caméra de cinéma : orbite lente et basse, puis recul pour cadrer le ciel peint
  if env.cam then
    env.cam.override = function()
      local t = os.clock() - t0
      local c = g + V3(0, 3.5, 0)
      if t < 1.4 then
        local a = self.yaw + 0.6 + t * 0.45
        return CFrame.lookAt(c + V3(-math.sin(a) * 12, 2.5 + t, -math.cos(a) * 12), c + V3(0, 1.5, 0)), 55
      elseif t < 3.9 then
        local p = g + fwd * 30 + V3(0, 8, 0)
        return CFrame.lookAt(p, g + V3(0, 9, 0) - fwd * 3), 62
      else
        local a = self.yaw + 0.3
        return CFrame.lookAt(c + V3(-math.sin(a) * 16, 3 - (t - 3.9) * 0.5, -math.cos(a) * 16), c + V3(0, 4, 0)), 66
      end
    end
  end
  if env.ui then env.ui.bars(true, 70) env.ui.vignette(0.55, 0.8) end
  if env.world then env.world.grade("ink", 0.9) end
  self.player:play("Kneel", { fadeIn = 0.25 })
  -- phase 1 : encre qui monte en spirales du sol, flaque autour
  Ink.splat(g, 6, { n = 10, life = 10 })
  for k = 1, 6 do
    local a0 = k / 6 * math.pi * 2
    Util.later(0.1 + k * 0.08, function()
      local pts = {}
      for j = 0, 20 do
        local u = j / 20
        local a = a0 + u * 4.5
        local r = 4.2 - 1.6 * u
        pts[#pts + 1] = g + V3(math.cos(a) * r, 0.3 + u * 9, math.sin(a) * r)
      end
      Ink.path(pts, { width = 0.9, life = 1.2, strands = 3 }, 0.9)
    end)
  end
  -- phase 2 : le pinceau peint 永 dans le ciel derrière le sabreur
  local gc = g - fwd * 6 + V3(0, 13, 0)
  local glyphCF = CFrame.lookAt(gc, gc - fwd)
  Util.later(1.4, function()
    self.brushTip = gc + V3(-3, 6, 0)
    Ink.paint(Ink.GLYPH_YONG, glyphCF, 15, 2.0, { width = 1.7, life = 3.4, strands = 4 }, function(p) self.brushTip = p end)
  end)
  -- phase 3 : l'idéogramme s'embrase, le dragon en sort et plonge dans la lame
  Util.later(3.5, function()
    self.brushTip = nil
    Ink.paint(Ink.GLYPH_YONG, glyphCF * CFrame.new(0, 0, -0.3), 15, 0.4, { width = 0.6, life = 0.9, core = K.emberHot, glow = true })
    for k = 1, 5 do Util.later(k * 0.06, function() Ink.flames(gc + V3(Util.rand(-6, 6), Util.rand(-6, 6), 0), 2.5, 0.8) end) end
    if env.world then env.world.bloomPulse(1.8, 0.8) end
  end)
  Util.later(3.9, function()
    local sword = self.rig:bladeWorld(0.8)
    local turns = 2
    Ink.dragon(function(u)
      local a = u * turns * math.pi * 2
      local r = 14 * (1 - u) + 1
      local y = 13 * (1 - u) + 2 + 4 * math.sin(u * math.pi)
      local p = g + V3(math.cos(a) * r, y, math.sin(a) * r)
      return gc:Lerp(p, math.min(1, u * 4)):Lerp(sword, math.max(0, (u - 0.85) / 0.15))
    end, 1.15, { scale = 1.3, glow = true, life = 1.0 })
  end)
  Util.later(5.05, function()
    self.player:play("Ascend", {
      fadeIn = 0.03,
      onMarker = function(name)
        if name ~= "Burst" then return end
        self:setAwakened(true)
        if env.world then env.world.grade("awaken", 0.06) env.world.bloomPulse(3.6, 1.2) Util.later(0.9, function() env.world.grade("normal", 1.6) end) end
        if env.ui then env.ui.flash(K.white, 0.6, 0.85) env.ui.title("ÉVEIL", "永 · l'encre devient braise", "永", Color3.fromRGB(190, 28, 32)) env.ui.vignette(0, 1.2) end
        if env.cam then env.cam.shake(1.6, 0.8) env.cam.punchFov(22, 0.7) end
        Ink.seal(g, "醒", 10, { ground = true, life = 5, yaw = self.yaw })
        Ink.enso(V3(g.X, 0.35, g.Z), 13, 0.25, { width = 3.2, life = 3.5, core = K.ember, glow = true })
        Ink.rings(g, 6, 26, 5, { core = K.ember, width = 1.8, life = 1.2 })
        Ink.splat(g, 12, { n = 22, ember = true, life = 12 })
        Ink.droplets(g + V3(0, 2, 0), 30, 40, { emberP = 0.5, size = 1.3 })
        Ink.flames(g + V3(0, 1, 0), 6, 1.4)
        -- colonne de braise : un trait vertical géant qui monte de la lame
        Ink.path({ g + V3(0, 0.5, 0), g + V3(0, 46, 0) }, { width = 5, life = 1.4, color = K.ember, washColor = K.emberHot, washTr = 0.6, core = K.white, coreScale = 0.2, glow = true, strands = 6, spacing = 1.5 }, 0.18)
      end,
      onDone = function()
        if self.state == "awaken" then self.state = "free" end
      end,
    })
  end)
  Util.later(6.4, function()
    if env.cam then env.cam.override = nil end
    if env.ui then env.ui.bars(false) end
  end)
end

function H:setAwakened(on)
  self.awakened = on
  self.awakeT = on and AWAKE_TIME or 0
  self.rig:setAwakened(on)
  self.brush.tip.Color = on and K.ember or K.ink
  self.brush.tip.Material = on and Enum.Material.Neon or Enum.Material.SmoothPlastic
  if not on then
    Ink.droplets(self:center(), 14, 14, { emberP = 0.3 })
    Ink.splat(self:ground(), 4, { n = 8 })
  end
end

------------------------------------------------------------------ G : ENSŌ (ultime)
-- bond à 16 studs, un tour et demi lame tendue (le cercle peint dans le ciel), plongée ; au sol un ensō géant se referme
-- et tout ce qui est dedans est tranché, puis le sceau tombe.
function H:enso()
  if self.state ~= "free" then return end
  self.state = "enso"
  self:endSweep()
  local env = self.env
  local aw = self.awakened
  local clip = Anim.Data.clips.Enso
  local main = self:aim(30)
  local center = main and V3(main.pos.X, 0, main.pos.Z) or (self:ground() + self:forward() * 10)
  local startPos = self.pos
  local peak = 16
  -- trajectoire verticale pilotée par le temps du clip
  self.hCurve = function(t)
    if t < 0.42 then return 0 end
    if t < 0.62 then return peak * Util.outCubic((t - 0.42) / 0.2) end
    if t < 1.45 then return peak + math.sin((t - 0.62) * 6) * 0.4 end
    if t < 1.75 then return peak * (1 - Util.inQuad((t - 1.45) / 0.3)) end
    return 0
  end
  self.hMove = function(t)
    local u = math.clamp((t - 0.42) / 1.33, 0, 1)
    return startPos:Lerp(center - self:forward() * 1.5, Util.smooth(u))
  end
  if env.cam then
    local t0 = os.clock()
    env.cam.override = function()
      local t = os.clock() - t0
      local up = math.min(1, t / 0.6)
      return CFrame.lookAt(center + V3(0, 16 + 30 * up, 24 + 10 * up), center + V3(0, 6 * up, 0)), 70
    end
  end
  if env.ui then env.ui.bars(true, 60) end
  self.player:play("Enso", {
    onMarker = function(name, mt)
      if name == "Jump" then
        Ink.splat(self:ground(), 4, { n = 8 })
        Ink.rings(self:ground(), 2, 8, 2, {})
      elseif name == "TrailOn" then
        self:startSweep(clip, mt, { width = 3.2, life = 1.4, core = true })
      elseif name == "TrailOff" then
        self:emitSweep(true)
      elseif name == "Dive" then
        if env.cam then env.cam.punchFov(12, 0.4) end
      elseif name == "Hit" then
        local g = center
        Ink.enso(V3(g.X, 0.35, g.Z), 20, 0.22, { width = 4.4, life = 3.2, core = aw and K.ember or nil, glow = aw })
        Ink.splat(g, 8, { n = 14, ember = aw, life = 10 })
        Ink.droplets(g + V3(0, 1, 0), 24, 34, { emberP = aw and 0.5 or 0.1, size = 1.3 })
        if env.cam then env.cam.shake(1.8, 0.6) end
        if env.world then env.world.bloomPulse(2.8, 0.8) end
        local inside = {}
        for _, d in ipairs(env.dummies) do
          if flat(d.pos - g).Magnitude < 22 then inside[#inside + 1] = d end
        end
        -- les coupes : traits qui traversent le cercle, puis chaque cible saute
        for k = 1, 10 do
          Util.later(0.18 + k * 0.035, function()
            local a = Util.rand(0, math.pi)
            local d = V3(math.cos(a), 0, math.sin(a)) * 19
            local o = V3(Util.rand(-6, 6), Util.rand(1, 5), Util.rand(-6, 6))
            Ink.path({ g + o - d, g + o + d }, { width = 1.0 + (k % 3) * 0.3, life = 0.8, core = aw and K.emberHot or K.ember, coreScale = 0.15, strands = 2, feibai = 1, spacing = 2.2 }, 0.05)
          end)
        end
        Util.later(0.6, function()
          for _, d in ipairs(inside) do
            self:strike(d, { power = 4.2, dmg = 1600, force = 20, launch = 54, hs = 0.08, mark = "crater" })
            if aw then Ink.flames(d:chest(), 3.5, 1) end
          end
          if #inside > 0 then self:bumpCombo(#inside, 5) end
          Ink.seal(g + V3(0, 0, 0), "円", 9, { ground = true, life = 4 })
          if env.ui then env.ui.title("円", "ENSŌ", "禅") end
          if aw then self:summonDragon(g + V3(0, 34, 0) - self:forward() * 20, g) end
        end)
      end
    end,
    onDone = function()
      self.hCurve, self.hMove = nil, nil
      if self.state == "enso" then self.state = "free" end
    end,
  })
  Util.later(2.6, function()
    if env.cam then env.cam.override = nil end
    if env.ui then env.ui.bars(false) end
  end)
end

------------------------------------------------------------------ saut
function H:jump()
  if self.state == "free" and self.h <= 0.05 then
    self.vy = JUMP
    Ink.splat(self:ground(), 1.6, { n = 4, life = 3 })
  end
end

------------------------------------------------------------------ boucle
function H:updateBrush(dt, t)
  local b = self.brush
  local target, k
  if self.brushTip then
    target = self.brushTip + V3(0.3, 2.2, 0.3)
    k = 18
  else
    target = (self.rig.cf * CFrame.new(2.3, 5.6 + self.h + math.sin(t * 1.7) * 0.35, 1.9)).Position
    k = 6
  end
  b.pos = b.pos:Lerp(target, math.min(1, dt * k))
  local cf = CFrame.new(b.pos) * CFrame.Angles(0, self.yaw, 0) * CFrame.Angles(math.rad(self.brushTip and -10 or 20), 0, math.rad(self.brushTip and 8 or -18 + math.sin(t * 1.3) * 6))
  for _, it in ipairs(b.list) do it.p.CFrame = cf * it.off end
end

function H:update(dt, t, mv, camPos)
  self.t = t
  if self.expire > 0 then
    self.expire = self.expire - dt
    if self.expire <= 0 then self.combo = 0 end
  end
  if self.awakened then
    self.awakeT = self.awakeT - dt
    if self.env.ui then self.env.ui.awake(self.awakeT / AWAKE_TIME) end
    if self.awakeT <= 0 then
      self:setAwakened(false)
      if self.env.ui then self.env.ui.awake(0) end
    end
  end
  local moving = mv.Magnitude > 0.1
  if self.state == "free" then
    local want = moving and (mv.Unit * math.min(1, mv.Magnitude) * SPEED * (self.awakened and 1.15 or 1)) or V3(0, 0, 0)
    self.vel = self.vel:Lerp(want, math.min(1, dt * (moving and 10 or 8)))
    self.pos = self.pos + self.vel * dt
    if moving then self.yaw = self.yaw + angDiff(self.yaw, yawOf(mv)) * math.min(1, dt * 12) end
  else
    self.vel = self.vel * math.max(0, 1 - 8 * dt)
  end
  if self.curClip and (self.state == "attack" or self.state == "iai") and self.player.clip == self.curClip then self:pushRoot(self.curClip) end
  -- verticale
  if self.hCurve and self.player.clip then
    self.h = self.hCurve(self.player:progress())
    if self.hMove then self.pos = self.hMove(self.player:progress()) end
  elseif self.float > 0 then
    self.float = self.float - dt
  elseif self.h > 0 or self.vy > 0 then
    self.vy = self.vy - GRAVITY * dt
    self.h = self.h + self.vy * dt
    if self.h <= 0 then
      self.h = 0
      if self.vy < -30 then Ink.splat(self:ground(), 2, { n = 5, life = 3 }) end
      self.vy = 0
    end
  end
  local r = flat(self.pos).Magnitude
  if r > ARENA then self.pos = flat(self.pos).Unit * ARENA end
  -- pose
  local speed = flat(self.vel).Magnitude
  self.moveBlend = self.moveBlend + ((speed > 3 and 1 or 0) - self.moveBlend) * math.min(1, dt * 10)
  self.phase = self.phase + dt * (6 + speed * 0.4)
  local loco
  if self.h > 0.05 and self.state == "free" then
    loco = Anim.airPose(self.vy)
  else
    local idle = Anim.idlePose(t)
    loco = (self.moveBlend > 0.02) and Anim.blend(idle, Anim.runPose(self.phase, math.min(1, speed / SPEED)), self.moveBlend) or idle
  end
  local out = self.player:update(dt, loco)
  self.rig.snap = self.h <= 0.05
  self.rig.lift = self.h
  self.rig:setGround(self.pos, self.yaw)
  self.rig:applyPose(out)
  self.rig:updateChains(math.min(dt, 1 / 30))
  self:emitSweep()
  -- traînée d'encre à la course
  if self.state == "free" and speed > SPEED * 0.8 then
    self.ghostT = self.ghostT - dt
    if self.ghostT <= 0 then
      self.ghostT = self.awakened and 0.07 or 0.12
      self:inkGhost(0.22)
    end
  end
  self:updateBrush(dt, t)
end

return H
