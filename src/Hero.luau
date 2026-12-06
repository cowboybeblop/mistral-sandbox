-- Hero : le personnage jouable. Machine à états (free / attack / dash / barrage / charge / release / awaken),
-- combo en 5 coups avec tampon d'entrée et fenêtre ComboWindow, auto-visée, détection de touche,
-- escalade des effets à chaque palier, hit-stop. Les effets suivent les MARQUEURS de l'animation (TrailOn, Hit, TrailOff...).
local Util = require(script.Parent.Util)
local Rig = require(script.Parent.Rig)
local Anim = require(script.Parent.Anim)
local Aura = require(script.Parent.Aura)
local Fx = require(script.Parent.Fx)
local V3 = Vector3.new

local Hero = {}
Hero.__index = Hero

local SPEED = 24
local GRAVITY = 120
local JUMP = 52
local ARENA = 90

-- une ligne par coup du combo : chaque palier est plus grand, plus vif, visiblement différent
local STEP = {
  { clip = "M1", power = 1.0, dmg = 120, force = 15, launch = 0,  hs = 0.05, range = 7.5,  cone = 0.25, pivot = V3(0, 0.9, 0),  tilt = 0,           a0 = 0.7,  a1 = -0.2, r = 4.4, w = 2.2, life = 0.22 },
  { clip = "M2", power = 1.5, dmg = 170, force = 18, launch = 0,  hs = 0.06, range = 8,    cone = 0.1,  pivot = V3(0, 0.9, 0),  tilt = 0,           a0 = 1.1,  a1 = -0.9, r = 4.8, w = 2.6, life = 0.26 },
  { clip = "M3", power = 2.3, dmg = 260, force = 10, launch = 52, hs = 0.08, range = 8.5,  cone = 0.1,  pivot = V3(0, 0.4, 0),  tilt = -math.pi / 2, a0 = -0.5, a1 = 2.2,  r = 5.6, w = 3.4, life = 0.3 },
  { clip = "M4", power = 3.2, dmg = 380, force = 26, launch = 12, hs = 0.1,  range = 10,   cone = -2,   pivot = V3(0, -0.5, 0), tilt = 0,           a0 = -1.6, a1 = 1.0,  r = 5.6, w = 3.2, life = 0.34 },
  { clip = "M5", power = 4.8, dmg = 900, force = 38, launch = 64, hs = 0.14, range = 13,   cone = -2,   pivot = V3(0, 1.2, 0),  tilt = -math.pi / 2, a0 = 2.8,  a1 = -0.2, r = 7.8, w = 5.8, life = 0.4 },
}

local function flat(v) return V3(v.X, 0, v.Z) end
local function yawOf(d) return math.atan2(-d.X, -d.Z) end
local function angDiff(a, b) return ((b - a + math.pi) % (math.pi * 2)) - math.pi end

function Hero.new(env)
  local self = setmetatable({}, Hero)
  self.env = env
  self.rig = Rig.build({ name = "Heros", kind = "hero", accent = Aura.INFO.solaire.p, seed = 7 })
  self.player = Anim.newPlayer(self.rig)
  self.pos = V3(0, 0, 14)
  self.yaw = 0
  self.vel = V3(0, 0, 0)
  self.h = 0
  self.vy = 0
  self.state = "free"
  self.combo = 0          -- dernier coup joué (1..5)
  self.window = false     -- ComboWindow ouverte
  self.buffer = false     -- coup demandé pendant l'attaque
  self.expire = 0         -- temps restant avant que le combo retombe
  self.hits = 0           -- compteur affiché
  self.phase = 0
  self.moveBlend = 0
  self.moveD = 0
  self.ghostT = 0
  self.baseS = 0.55
  self.boost = 0
  self.comboBoost = 0
  self.t = 0
  self.auraId = nil
  self.kit = nil
  self.charge = nil
  self:setAura("solaire")
  return self
end

function Hero:pal() return Aura.INFO[self.auraId] end

function Hero:setAura(id)
  if self.kit then self.kit:destroy() end
  self.auraId = id
  local pal = Aura.INFO[id]
  self.kit = Aura.new(self.rig, id)
  self.rig:setTint(pal.p)
  self.rig:setEyes(pal.a)
  self.rig:setHair(pal.d, false)
  self:applyIntensity()
  if self.env.ui then self.env.ui.setAura(id) end
end

function Hero:applyIntensity()
  local s = math.clamp(self.baseS + self.boost + self.comboBoost, 0, 1)
  self.kit:setTarget(s)
  if self.env.ui then self.env.ui.setIntensity(self.baseS) end
end

function Hero:setIntensity(s)
  self.baseS = math.clamp(s, 0, 1)
  self:applyIntensity()
end

------------------------------------------------------------------ outils de combat
function Hero:forward() return V3(-math.sin(self.yaw), 0, -math.cos(self.yaw)) end
function Hero:center() return self.rig:center() end

function Hero:nearest(maxDist)
  local best, bd = nil, maxDist
  for _, d in ipairs(self.env.dummies) do
    local dist = flat(d.pos - self.pos).Magnitude
    if dist < bd then best, bd = d, dist end
  end
  return best, bd
end

-- tourne vers la cible la plus proche (auto-visée) ; renvoie la cible
function Hero:aim(maxDist)
  local t, dist = self:nearest(maxDist or 34)
  if t then
    local d = flat(t.pos - self.pos)
    if d.Magnitude > 0.1 then self.yaw = yawOf(d) end
  end
  return t, dist
end

function Hero:targetsInCone(range, cone)
  local out = {}
  local fwd = self:forward()
  for _, d in ipairs(self.env.dummies) do
    local to = flat(d.pos - self.pos)
    local dist = to.Magnitude
    if dist <= range and (cone < -1 or dist < 1.5 or to.Unit:Dot(fwd) >= cone) then
      out[#out + 1] = d
    end
  end
  return out
end

function Hero:hitTargets(list, power, dmg, force, launch, hs, big)
  local pal = self:pal()
  local any = false
  for _, d in ipairs(list) do
    any = true
    local dir = flat(d.pos - self.pos)
    if dir.Magnitude < 0.1 then dir = self:forward() end
    d:hit(dir, force, launch, pal.p)
    d.freeze = hs
    local at = d:chest()
    Fx.impact(at, pal, power, dir.Unit)
    Fx.flavor(self.auraId, at, pal, power)
    if self.env.ui then
      self.env.ui.damage(at + V3(0, 1.5, 0), tostring(math.floor(dmg * Util.rand(0.9, 1.1))), pal.a, big)
    end
  end
  if any then self.player:hitstop(hs) end
  return any
end

function Hero:bumpCombo(n, step)
  self.hits = self.hits + n
  if self.env.ui then self.env.ui.combo(self.hits, step, self:pal().p) end
end

function Hero:ghost(life) self.rig:ghost(self:pal().p, life or 0.3, 0.55) end

-- avance la racine selon le clip (le clip ne déplace pas la racine : c'est le code)
function Hero:pushRoot(clip)
  local d = Anim.moveAt(clip, self.player:progress())
  local delta = d - self.moveD
  self.moveD = d
  if delta ~= 0 then
    local t, dist = self:nearest(40)
    local step = delta
    if t and delta > 0 then
      local to = flat(t.pos - self.pos)
      local ahead = to.Unit:Dot(self:forward())
      if ahead > 0.5 then step = math.min(delta, math.max(0, to.Magnitude - 3.2)) end
    end
    self.pos = self.pos + self:forward() * step
  end
end

------------------------------------------------------------------ combo de 5 coups
function Hero:attack()
  if self.state == "free" then
    if self.expire <= 0 then self.combo = 0 end
    self:startStep(self.combo % 5 + 1)
  elseif self.state == "attack" then
    if self.window then
      self:startStep(self.combo % 5 + 1)
    else
      self.buffer = true
    end
  end
end

function Hero:startStep(n)
  local cfg = STEP[n]
  self.state = "attack"
  self.combo = n
  self.window = false
  self.buffer = false
  self.moveD = 0
  self.expire = 0
  if n == 1 then self.hits = 0 end
  self:aim(34)
  self.comboBoost = 0.07 * n
  self:applyIntensity()
  local pal = self:pal()
  local clip = Anim.Data.clips[cfg.clip]
  self.curClip = clip
  self.player:play(cfg.clip, {
    onMarker = function(name) self:onMarker(name, n) end,
    onDone = function()
      if self.state == "attack" and self.combo == n then
        self.state = "free"
        self.expire = 0.55
      end
    end,
  })
  if n >= 4 then self:ghost(0.35) end
end

function Hero:onMarker(name, n)
  local cfg = STEP[n]
  local pal = self:pal()
  if name == "TrailOn" then
    local base = CFrame.new(self.pos + V3(0, 3 + self.h + (self.rig.lift - self.h) + cfg.pivot.Y, 0)) * CFrame.Angles(0, self.yaw, 0) * CFrame.Angles(0, 0, cfg.tilt)
    local dur = (n == 5) and 0.18 or 0.12
    Fx.slash(base, cfg.r, cfg.w, cfg.a0, cfg.a1, dur, pal, cfg.life)
    if n >= 3 then self:ghost(0.3) end
  elseif name == "Hit" then
    local list = self:targetsInCone(cfg.range, cfg.cone)
    local any = self:hitTargets(list, cfg.power, cfg.dmg, cfg.force, cfg.launch, cfg.hs, n >= 4)
    if any then self:bumpCombo(#list, n) end
    local ground = V3(self.pos.X, 0, self.pos.Z) + self:forward() * 3.5
    if n == 3 then
      Fx.dust(ground, 8, 5, 10)
      Fx.shockRingGround(ground, pal, 14)
    elseif n == 4 then
      Fx.dust(V3(self.pos.X, 0, self.pos.Z), 14, 7, 16)
      Fx.shockwave(V3(self.pos.X, 0.1, self.pos.Z), pal, 18)
      if self.env.cam then self.env.cam.punchFov(5, 0.3) end
    elseif n == 5 then
      local g = V3(self.pos.X, 0, self.pos.Z) + self:forward() * 4.5
      Fx.shockwave(g, pal, 34)
      Fx.cracks(g, pal, 20, 12, 2.2)
      Fx.debris(g, pal, 26, 3.2)
      Fx.pillar(g, pal, 48, 9)
      Fx.dust(g, 18, 9, 20)
      if self.env.world then self.env.world.bloomPulse(2.6, 0.6) end
      if self.env.cam then self.env.cam.punchFov(14, 0.45) end
      if Fx.onShake then Fx.onShake(1.2, 0.5) end
      if self.env.ui then self.env.ui.flash(pal.p, 0.35, 0.35) end
      self.kit:burst(0.7)
    end
  elseif name == "ComboWindow" then
    self.window = true
    if self.buffer and n < 5 then
      self.buffer = false
      self:startStep(n + 1)
    elseif self.buffer and n == 5 then
      self.buffer = false
      self.window = false
      self:startStep(1)
    end
  end
end

------------------------------------------------------------------ dash (E)
function Hero:dash()
  if self.state ~= "free" and not (self.state == "attack" and self.window) then return end
  self.state = "dash"
  self.moveD = 0
  self.buffer = false
  self:aim(40)
  local pal = self:pal()
  self.curClip = Anim.Data.clips.Dash
  self.comboBoost = 0.15
  self:applyIntensity()
  local lastGhost = 0
  self.player:play("Dash", {
    onMarker = function(name)
      if name == "DashStart" then
        Fx.dust(V3(self.pos.X, 0, self.pos.Z), 10, 6, 14)
        Fx.shockRingGround(V3(self.pos.X, 0, self.pos.Z), pal, 10)
        if self.env.cam then self.env.cam.punchFov(10, 0.4) end
        self:ghost(0.4)
      elseif name == "TrailOn" then
        local base = CFrame.new(self.pos + V3(0, 3.6, 0)) * CFrame.Angles(0, self.yaw, 0)
        Fx.slash(base, 5, 2.4, 0.5, -0.1, 0.1, pal, 0.2)
      elseif name == "Hit" then
        local list = self:targetsInCone(9, 0.2)
        if self:hitTargets(list, 2.0, 220, 30, 8, 0.07, false) then self:bumpCombo(#list, 2) end
        self:ghost(0.3)
      end
    end,
    onDone = function()
      self.state = "free"
      self.expire = 0.4
      self.combo = 0
    end,
  })
end

------------------------------------------------------------------ rafale (F)
function Hero:barrage()
  if self.state ~= "free" then return end
  self.state = "barrage"
  self.buffer = false
  self:aim(34)
  local pal = self:pal()
  self.hits = 0
  self.comboBoost = 0.25
  self:applyIntensity()
  local total = 12
  local i = 0
  local function nextPunch()
    i = i + 1
    local last = (i == total)
    self.player:play((i % 2 == 1) and "PunchR" or "PunchL", {
      speed = 1.3, fadeIn = 0.02, fadeOut = 0.03,
      onMarker = function()
        local list = self:targetsInCone(8, 0.2)
        local p = last and 3.6 or (1.0 + i * 0.1)
        if self:hitTargets(list, p, last and 700 or 60, last and 34 or 3, last and 40 or 0, last and 0.14 or 0.025, last) then
          self:bumpCombo(#list, math.min(5, 1 + math.floor(i / 3)))
        end
        if i % 3 == 0 then self:ghost(0.25) end
        local base = CFrame.new(self.pos + V3(0, 3.2 + Util.rand(-0.6, 0.8), 0)) * CFrame.Angles(0, self.yaw + Util.rand(-0.3, 0.3), Util.rand(-0.5, 0.5))
        Fx.slash(base, 4.6, 1.6, 0.6, -0.4, 0.07, pal, 0.14)
        if last then
          local g = V3(self.pos.X, 0, self.pos.Z) + self:forward() * 4
          Fx.shockwave(g, pal, 26)
          Fx.cracks(g, pal, 14, 9, 1.8)
          Fx.pillar(g, pal, 34, 7)
          if self.env.cam then self.env.cam.punchFov(12, 0.4) end
        end
      end,
      onDone = function()
        if i < total then nextPunch() else
          self.state = "free"
          self.expire = 0.3
          self.combo = 0
        end
      end,
    })
    self.pos = self.pos + self:forward() * 0.35
  end
  nextPunch()
end

------------------------------------------------------------------ ultime (Q)
function Hero:ultimate()
  if self.state ~= "free" then return end
  self.state = "charge"
  local pal = self:pal()
  local env = self.env
  self:aim(60)
  self.player:play("Charge")
  self.charge = Fx.charge(self.rig, pal)
  self.boost = 0.4
  self:applyIntensity()
  if env.world then env.world.darken(1, 0.9) end
  if env.ui then env.ui.bars(true) end
  if env.cam then env.cam.setUlt(1) end
  Util.later(1.8, function()
    if self.state ~= "charge" then return end
    self.state = "release"
    self.charge.stop(true)
    self.charge = nil
    self:aim(80)
    self.player:play("Release", {
      fadeIn = 0.04,
      onMarker = function(name)
        if name == "Hit" then
          local fwd = self:forward()
          local origin = self:center() + fwd * 2.5 + V3(0, 0.6, 0)
          Fx.nova(origin, fwd, pal, { length = 130, hold = 1.4 })
          if env.ui then env.ui.flash(pal.w, 0.8, 0.9) env.ui.title(Aura.INFO[self.auraId].name, pal.p) end
          if env.world then env.world.bloomPulse(4, 1.4) end
          if env.cam then env.cam.punchFov(26, 0.8) end
          if Fx.onShake then Fx.onShake(2.0, 1.2) end
          self.kit:burst(1.6)
          -- tout ce qui est dans le couloir du rayon est balayé
          for _, d in ipairs(env.dummies) do
            local to = d.pos - self.pos
            local along = to:Dot(fwd)
            local side = (flat(to) - fwd * along).Magnitude
            if along > 0 and side < 11 then
              Util.later(0.1 + along / 130 * 0.28, function()
                self:hitTargets({ d }, 4.6, 2400, 52, 70, 0.1, true)
              end)
            end
          end
          self:bumpCombo(#env.dummies, 5)
        end
      end,
      onDone = function()
        self.state = "free"
        self.expire = 0
        self.combo = 0
      end,
    })
    Util.later(2.8, function()
      if env.world then env.world.darken(0, 1.4) end
      if env.ui then env.ui.bars(false) end
      if env.cam then env.cam.setUlt(0) end
      self.boost = 0
      self:applyIntensity()
    end)
  end)
end

------------------------------------------------------------------ éveil (R)
function Hero:awaken()
  if self.state ~= "free" then return end
  self.state = "awaken"
  local pal = self:pal()
  local env = self.env
  self.player:play("Awaken", {
    onMarker = function(name)
      if name == "Burst" then
        self.kit:burst(1.5)
        self.boost = 0.45
        self:applyIntensity()
        self.rig:setHair(pal.p, true)
        if env.ui then env.ui.flash(pal.w, 0.6, 0.7) env.ui.title("ÉVEIL", pal.p) end
        if env.world then env.world.bloomPulse(3.4, 1.0) end
        if env.cam then env.cam.punchFov(20, 0.6) end
        if Fx.onShake then Fx.onShake(1.4, 0.8) end
        local g = V3(self.pos.X, 0, self.pos.Z)
        Fx.shockwave(g, pal, 30)
        Fx.cracks(g, pal, 16, 12, 2.4)
        Fx.pillar(g, pal, 60, 10)
        Fx.debris(g, pal, 22, 2.4)
        Util.later(7, function()
          self.boost = 0
          self:applyIntensity()
          self.rig:setHair(pal.d, false)
        end)
      end
    end,
    onDone = function() self.state = "free" end,
  })
end

------------------------------------------------------------------ saut
function Hero:jump()
  if self.state == "free" and self.h <= 0.05 then
    self.vy = JUMP
    Fx.dust(V3(self.pos.X, 0, self.pos.Z), 6, 4, 8)
  end
end

------------------------------------------------------------------ boucle
-- mv : direction de marche en coordonnées monde (longueur <= 1), camPos : position caméra
function Hero:update(dt, t, mv, camPos)
  self.t = t
  if self.expire > 0 then
    self.expire = self.expire - dt
    if self.expire <= 0 then
      self.combo = 0
      self.comboBoost = 0
      self:applyIntensity()
    end
  end
  local moving = mv.Magnitude > 0.1
  -- déplacement libre
  if self.state == "free" then
    local want = moving and (mv.Unit * math.min(1, mv.Magnitude) * SPEED) or V3(0, 0, 0)
    self.vel = self.vel:Lerp(want, math.min(1, dt * (moving and 12 or 9)))
    self.pos = self.pos + self.vel * dt
    if moving then
      local want_yaw = yawOf(mv)
      self.yaw = self.yaw + angDiff(self.yaw, want_yaw) * math.min(1, dt * 14)
    end
  else
    self.vel = self.vel * math.max(0, 1 - 8 * dt)
  end
  if self.curClip and (self.state == "attack" or self.state == "dash") then self:pushRoot(self.curClip) end
  -- verticale
  if self.h > 0 or self.vy > 0 then
    self.vy = self.vy - GRAVITY * dt
    self.h = self.h + self.vy * dt
    if self.h <= 0 then
      self.h = 0
      if self.vy < -20 then Fx.dust(V3(self.pos.X, 0, self.pos.Z), 6, 4, 8) end
      self.vy = 0
    end
  end
  -- limite de l'arène
  local r = flat(self.pos).Magnitude
  if r > ARENA then self.pos = flat(self.pos).Unit * ARENA end
  -- pose
  local speed = flat(self.vel).Magnitude
  self.moveBlend = self.moveBlend + ((speed > 3 and 1 or 0) - self.moveBlend) * math.min(1, dt * 12)
  self.phase = self.phase + dt * (6 + speed * 0.42)
  local loco
  if self.h > 0.05 then
    loco = Anim.airPose(self.vy)
  else
    local idle = Anim.idlePose(t)
    loco = self.moveBlend > 0.02 and Anim.blend(idle, Anim.runPose(self.phase, math.min(1, speed / SPEED)), self.moveBlend) or idle
  end
  local out = self.player:update(dt, loco)
  self.rig.snap = self.h <= 0.05
  self.rig.lift = self.h + (out.Lift or 0)
  self.rig:setGround(self.pos, self.yaw)
  self.rig:applyPose(out)
  -- images rémanentes à la course
  if self.state == "free" and speed > SPEED * 0.8 then
    self.ghostT = self.ghostT - dt
    if self.ghostT <= 0 then
      self.ghostT = 0.09
      if self.baseS > 0.5 then self.rig:ghost(self:pal().p, 0.22, 0.75) end
    end
  end
  self.kit:update(dt, t, camPos)
end

return Hero
