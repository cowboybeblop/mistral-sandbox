-- Anim : moteur d'animation par poses (clips de AnimData + locomotion procédurale + mélange).
-- Une pose = { <Articulation> = {rx,ry,rz}, RootPos = {x,y,z}, Lift = n }. Les poses sont IMMUABLES une fois créées.
local Util = require(script.Parent.Util)
local Data = require(script.Parent.AnimData)

local Anim = {}
Anim.Data = Data

local function copyPose(p)
  local n = {}
  for k, v in pairs(p) do
    if type(v) == "table" then n[k] = { v[1], v[2], v[3] } else n[k] = v end
  end
  return n
end
Anim.copyPose = copyPose

local function wrap(a)
  -- ramène un angle dans [-180, 180]
  return ((a + 180) % 360) - 180
end

-- surcharge : applique des modifications ({Joint = {..}}) sur une copie de la pose
function Anim.with(base, over)
  local n = copyPose(base)
  for k, v in pairs(over) do
    if type(v) == "table" then n[k] = { v[1], v[2], v[3] } else n[k] = v end
  end
  return n
end

------------------------------------------------------------------ easing
local EASE = {
  snap = function(u) return 1 - (1 - u) ^ 3 end,
  smooth = function(u) return u * u * (3 - 2 * u) end,
  launch = function(u) return u * u end,
  flat = function(u) return u end,
  back = function(u) local c1 = 1.70158 local c3 = c1 + 1 return 1 + c3 * (u - 1) ^ 3 + c1 * (u - 1) ^ 2 end,
  hold = function(u) if u >= 1 then return 1 end return 0 end,
}
Anim.EASE = EASE

------------------------------------------------------------------ résolution et échantillonnage
local function overlay(prev, over)
  if over == "GUARD" then
    local n = copyPose(Data.GUARD)
    n.Lift = 0
    return n
  end
  local n = copyPose(prev)
  for k, v in pairs(over) do
    if type(v) == "table" then n[k] = { v[1], v[2], v[3] } else n[k] = v end
  end
  return n
end

-- transforme les clés « surcharges » d'un clip en poses complètes (mises en cache)
function Anim.resolve(clip)
  if clip._res then return clip._res end
  local res = {}
  local prev = copyPose(Data.GUARD)
  prev.Lift = 0
  for i, k in ipairs(clip.keys) do
    local pose = overlay(prev, k[3])
    res[i] = { t = k[1], ease = k[2], pose = pose }
    prev = pose
  end
  clip._res = res
  return res
end

local function lerpTriple(a, b, e)
  a = a or { 0, 0, 0 }
  b = b or { 0, 0, 0 }
  return { a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e, a[3] + (b[3] - a[3]) * e }
end

function Anim.blend(a, b, w)
  if w <= 0 then return a end
  if w >= 1 then return b end
  local n = {}
  for k, v in pairs(a) do
    if k == "Lift" then n.Lift = v + ((b.Lift or 0) - v) * w
    else n[k] = lerpTriple(v, b[k], w) end
  end
  for k, v in pairs(b) do
    if n[k] == nil then
      if k == "Lift" then n.Lift = (a.Lift or 0) + (v - (a.Lift or 0)) * w
      else n[k] = lerpTriple(a[k], v, w) end
    end
  end
  return n
end

local function normalized(p)
  local n = {}
  for k, v in pairs(p) do
    if type(v) == "table" and k ~= "RootPos" then n[k] = { wrap(v[1]), wrap(v[2]), wrap(v[3]) } else n[k] = v end
  end
  return n
end

function Anim.sample(clip, t)
  local res = Anim.resolve(clip)
  if t <= res[1].t then return res[1].pose end
  for i = 2, #res do
    if t <= res[i].t then
      local a, b = res[i - 1], res[i]
      local u = (t - a.t) / math.max(b.t - a.t, 1e-6)
      local f = EASE[b.ease] or EASE.smooth
      return Anim.blend(a.pose, b.pose, f(u))
    end
  end
  return res[#res].pose
end

-- distance de déplacement cumulée prévue par le clip à l'instant t (poussée de racine faite par le code)
function Anim.moveAt(clip, t)
  local d = 0
  for _, m in ipairs(clip.move or {}) do
    local u = math.clamp((t - m[1]) / math.max(m[2] - m[1], 1e-6), 0, 1)
    d = d + m[3] * (1 - (1 - u) ^ 2)
  end
  return d
end

------------------------------------------------------------------ locomotion procédurale
function Anim.idlePose(t)
  local b = math.sin(t * 2.4)
  local p = copyPose(Data.GUARD)
  p.Waist = { -8 + b * 1.2, -35, 0 }
  p.LeftShoulder = { 50 + b * 1.6, 0, -10 }
  p.RightShoulder = { 35 + b * 1.2, 0, 8 }
  p.LeftKnee = { -40 - b * 1.5, 0, 0 }
  p.RightKnee = { -45 - b * 1.5, 0, 0 }
  p.Neck = { -4 - b * 0.6, 30, 0 }
  p.RootPos = { 0, -0.02 * b, 0 }
  p.Lift = 0
  return p
end

-- course : phase en radians, s = 0..1 (intensité)
function Anim.runPose(phase, s)
  local sn, cs = math.sin(phase), math.cos(phase)
  local p = {}
  local hipR = 52 * sn
  local hipL = -52 * sn
  local kneeR = -(18 + 66 * math.max(0, cs))
  local kneeL = -(18 + 66 * math.max(0, -cs))
  p.Root = { 0, 0, 0 }
  p.RightHip = { hipR, 0, 3 }
  p.LeftHip = { hipL, 0, -3 }
  p.RightKnee = { kneeR, 0, 0 }
  p.LeftKnee = { kneeL, 0, 0 }
  p.RightAnkle = { -(hipR + kneeR) * 0.55, 0, 0 }
  p.LeftAnkle = { -(hipL + kneeL) * 0.55, 0, 0 }
  p.Waist = { -16 * s, 12 * sn, 0 }
  p.Neck = { 8 * s, -12 * sn, 0 }
  p.RightShoulder = { -62 * sn, 0, 10 }
  p.LeftShoulder = { 62 * sn, 0, -10 }
  p.RightElbow = { 95, 0, 0 }
  p.LeftElbow = { 95, 0, 0 }
  p.RootPos = { 0, 0, 0 }
  p.Lift = 0.12 * math.abs(math.cos(phase))
  return p
end

-- en l'air : vy > 0 montée (jambes repliées), vy < 0 chute (jambes tendues, bras écartés)
function Anim.airPose(vy)
  local up = math.clamp(vy / 40, -1, 1)
  local p = {}
  p.Root = { 0, 0, 0 }
  p.Waist = { -10, -10, 0 }
  p.Neck = { 6, 10, 0 }
  p.LeftShoulder = { 70 + 30 * up, 0, -40 }
  p.RightShoulder = { 70 + 30 * up, 0, 40 }
  p.LeftElbow = { 50, 0, 0 }
  p.RightElbow = { 50, 0, 0 }
  p.LeftHip = { 38 + 20 * up, 0, -8 }
  p.RightHip = { 14 - 10 * up, 0, 8 }
  p.LeftKnee = { -70 - 20 * up, 0, 0 }
  p.RightKnee = { -50 - 20 * up, 0, 0 }
  p.LeftAnkle = { 20, 0, 0 }
  p.RightAnkle = { 10, 0, 0 }
  p.Lift = 0
  return p
end

-- recul d'un mannequin touché : k = 0..1 (intensité), t = temps depuis le choc
function Anim.staggerPose(t, k, side)
  local u = math.clamp(t / 0.5, 0, 1)
  local a = (1 - u) * k
  local p = {}
  p.Root = { 0, 0, 0 }
  p.Waist = { 22 * a, 18 * a * side, 10 * a * side }
  p.Neck = { 28 * a, -14 * a * side, 0 }
  p.LeftShoulder = { 40 + 80 * a, 0, -30 - 30 * a }
  p.RightShoulder = { 40 + 80 * a, 0, 30 + 30 * a }
  p.LeftElbow = { 30 + 50 * a, 0, 0 }
  p.RightElbow = { 30 + 50 * a, 0, 0 }
  p.LeftHip = { 14 * a, 0, -4 }
  p.RightHip = { -10 * a, 0, 4 }
  p.LeftKnee = { -22 * a, 0, 0 }
  p.RightKnee = { -14 * a, 0, 0 }
  p.Lift = 0
  return p
end

------------------------------------------------------------------ lecteur
local Player = {}
Player.__index = Player

function Anim.newPlayer(rig)
  local self = setmetatable({}, Player)
  self.rig = rig
  self.clip = nil
  self.t = 0
  self.speed = 1
  self.since = 0
  self.freeze = 0
  self.last = Anim.idlePose(0)
  self.stopT = nil
  return self
end

-- opts : speed, onMarker(nom), onDone(), fadeIn, fadeOut
function Player:play(name, opts)
  opts = opts or {}
  local clip = Data.clips[name]
  if not clip then error("clip inconnu : " .. tostring(name)) end
  self.clip = clip
  self.name = name
  self.t = 0
  self.since = 0
  self.speed = opts.speed or 1
  self.onMarker = opts.onMarker
  self.onDone = opts.onDone
  self.fadeIn = opts.fadeIn or 0.06
  self.fadeOut = opts.fadeOut or 0.14
  self.from = self.last
  self.fired = {}
  self.stopT = nil
  Anim.resolve(clip)
end

function Player:stop(fadeOut)
  if self.clip and self.clip.hold then self.stopT = 0 self.fadeOut = fadeOut or self.fadeOut
  else self.clip = nil end
end
function Player:isPlaying() return self.clip ~= nil end
function Player:current() return self.name end
function Player:hitstop(d) if d > self.freeze then self.freeze = d end end
function Player:progress() if not self.clip then return 0 end return self.t end

-- renvoie la pose finale (et la pose précédente de la clé : pour déplacer la racine voir moveAt)
function Player:update(dt, loco)
  local out = loco
  local step = dt
  if self.freeze > 0 then
    self.freeze = self.freeze - dt
    step = 0
  end
  if self.clip then
    local clip = self.clip
    self.since = self.since + dt
    local prevT = self.t
    self.t = self.t + step * self.speed
    for i, m in ipairs(clip.markers) do
      if not self.fired[i] and self.t >= m[1] then
        self.fired[i] = true
        if self.onMarker then Util.safe(self.onMarker, m[2], self.t) end
      end
    end
    local pose = Anim.sample(clip, math.min(self.t, clip.length))
    local inW = math.clamp(self.since / math.max(self.fadeIn, 1e-4), 0, 1)
    if inW < 1 then pose = Anim.blend(self.from, pose, Util.smooth(inW)) end
    local outW = 1
    if self.stopT ~= nil then
      self.stopT = self.stopT + dt
      outW = 1 - math.clamp(self.stopT / math.max(self.fadeOut, 1e-4), 0, 1)
    elseif not clip.hold then
      local remaining = clip.length - self.t
      outW = math.clamp(remaining / math.max(self.fadeOut, 1e-4), 0, 1)
    end
    if outW < 1 then pose = Anim.blend(loco, pose, Util.smooth(outW)) end
    out = pose
    local finished = false
    if self.stopT ~= nil and outW <= 0 then finished = true end
    if (not clip.hold) and self.t >= clip.length then finished = true end
    if finished then
      self.clip = nil
      local cb = self.onDone
      self.onDone = nil
      if cb then Util.safe(cb) end
    end
  end
  out = normalized(out)
  self.last = out
  return out
end

return Anim
