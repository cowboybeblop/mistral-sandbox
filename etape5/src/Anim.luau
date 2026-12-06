-- Anim : moteur de poses (clips d'AnimData + locomotion procédurale + mélanges).
-- Une pose = { Joint = {rx,ry,rz}, RF/LF = {x,y,z,coude} (mains), RB/LB = {dx,dy,dz,roulis} (lames), RootPos = {x,y,z}, Lift = n, Snap = 0..1 }.
-- Dans un clip, les valeurs sont interpolées telles quelles (0 -> -720 fait deux tours) ;
-- entre deux poses différentes (fondu, locomotion), les angles prennent le chemin le plus court.
-- Les poses sont IMMUABLES une fois créées.
local Util = require(script.Parent.Util)
local Data = require(script.Parent.AnimData)

local Anim = {}
Anim.Data = Data

local SCALARS = { Lift = 0, Snap = 1 }

local function copyPose(p)
  local n = {}
  for k, v in pairs(p) do
    if type(v) == "table" then
      local t = {}
      for i = 1, #v do t[i] = v[i] end
      n[k] = t
    else n[k] = v end
  end
  return n
end
Anim.copyPose = copyPose

local function wrap(a) return ((a + 180) % 360) - 180 end

function Anim.with(base, over)
  local n = copyPose(base)
  for k, v in pairs(over) do
    if type(v) == "table" then
      local t = {}
      for i = 1, #v do t[i] = v[i] end
      n[k] = t
    else n[k] = v end
  end
  return n
end

local EASE = {
  snap = function(u) return 1 - (1 - u) ^ 3 end,
  smooth = function(u) return u * u * (3 - 2 * u) end,
  launch = function(u) return u * u end,
  flat = function(u) return u end,
  back = function(u) local c1 = 1.70158 local c3 = c1 + 1 return 1 + c3 * (u - 1) ^ 3 + c1 * (u - 1) ^ 2 end,
  hold = function(u) if u >= 1 then return 1 end return 0 end,
  out = function(u) return 1 - (1 - u) * (1 - u) end,
}
Anim.EASE = EASE

local function overlay(prev, over, guard)
  if over == "GUARD" then
    local n = copyPose(guard)
    n.Lift = 0
    n.Snap = 1
    return n
  end
  return Anim.with(prev, over)
end

function Anim.resolve(clip)
  if clip._res then return clip._res end
  local res = {}
  local guard = Data.GUARDS[clip.guard or "epee"]
  local prev = copyPose(guard)
  prev.Lift = 0
  prev.Snap = 1
  for i, k in ipairs(clip.keys) do
    local pose = overlay(prev, k[3], guard)
    res[i] = { t = k[1], ease = k[2], pose = pose }
    prev = pose
  end
  clip._res = res
  return res
end

local function lerpArr(a, b, w, short, key)
  if not a then return b end
  if not b then return a end
  local n = {}
  local len = math.max(#a, #b)
  for i = 1, len do
    local x, y = a[i] or 0, b[i] or 0
    local pos = (key == "RootPos") or ((key == "RF" or key == "LF" or key == "RB" or key == "LB") and i <= 3)
    if short and not pos then
      n[i] = x + wrap(y - x) * w
    else
      n[i] = x + (y - x) * w
    end
  end
  return n
end

local function mix(a, b, w, short)
  if w <= 0 then return a end
  if w >= 1 then return b end
  local n = {}
  for k, v in pairs(a) do
    if type(v) == "table" then n[k] = lerpArr(v, b[k], w, short, k)
    else
      local y = b[k]
      if y == nil then y = SCALARS[k] or v end
      n[k] = v + (y - v) * w
    end
  end
  for k, v in pairs(b) do
    if n[k] == nil then
      if type(v) == "table" then n[k] = v
      else
        local x = SCALARS[k] or v
        n[k] = x + (v - x) * w
      end
    end
  end
  return n
end

-- mélange entre deux poses : chemin le plus court
function Anim.blend(a, b, w) return mix(a, b, w, true) end

function Anim.sample(clip, t)
  local res = Anim.resolve(clip)
  if t <= res[1].t then return res[1].pose end
  for i = 2, #res do
    if t <= res[i].t then
      local a, b = res[i - 1], res[i]
      local u = (t - a.t) / math.max(b.t - a.t, 1e-6)
      local f = EASE[b.ease] or EASE.smooth
      return mix(a.pose, b.pose, f(u), false)
    end
  end
  return res[#res].pose
end

function Anim.moveAt(clip, t)
  local d = 0
  for _, m in ipairs(clip.move or {}) do
    local u = math.clamp((t - m[1]) / math.max(m[2] - m[1], 1e-6), 0, 1)
    d = d + m[3] * (1 - (1 - u) ^ 2)
  end
  return d
end

function Anim.marker(clip, name)
  for _, m in ipairs(clip.markers) do if m[2] == name then return m[1] end end
  return nil
end

------------------------------------------------------------------ locomotion (par arme)
-- repos : garde souple, respiration, le poids passe d'un pied sur l'autre ; la pointe de la lame suit le souffle
function Anim.idlePose(t, kit)
  local b = math.sin(t * 2.0)
  local w = math.sin(t * 1.0)
  kit = kit or "epee"
  local G = Data.GUARDS[kit]
  local o = {
    Waist = { G.Waist[1] + b * 1.2, G.Waist[2] + w * 3, 0 }, Neck = { G.Neck[1] - b, G.Neck[2] - w * 3, 0 },
    LeftKnee = { G.LeftKnee[1] - b * 3, 0, 0 }, RightKnee = { G.RightKnee[1] - b * 3, 0, 0 },
    RootPos = { G.RootPos[1] + w * 0.06, G.RootPos[2] - 0.04 * b, 0 }, Lift = 0, Snap = 1,
  }
  local rf, lf, rb, lb = G.RF, G.LF, G.RB, G.LB
  o.RF = { rf[1], rf[2] + b * 0.05, rf[3] + w * 0.04, rf[4] }
  o.LF = { lf[1], lf[2] + b * 0.05, lf[3] - w * 0.05, lf[4] }
  if rb then o.RB = { rb[1], rb[2] + b * 0.04 + 0.02 * w, rb[3], rb[4] } end
  if lb then o.LB = { lb[1], lb[2] + b * 0.04, lb[3], lb[4] } end
  return Anim.with(G, o)
end

-- course : l'épée traîne basse derrière la hanche, les dagues restent serrées, le buste penché en avant
function Anim.runPose(phase, s, kit)
  local sn, cs = math.sin(phase), math.cos(phase)
  local hipR, hipL = 56 * sn, -56 * sn
  local kneeR = -(20 + 75 * math.max(0, cs))
  local kneeL = -(20 + 75 * math.max(0, -cs))
  local p = {
    Root = { 0, 6 * sn, 0 },
    Waist = { -20 * s, -10 * sn, 0 }, Neck = { 14 * s, 4 * sn, 0 },
    RightHip = { hipR, -6 * sn, 3 }, LeftHip = { hipL, -6 * sn, -3 },
    RightKnee = { kneeR, 0, 0 }, LeftKnee = { kneeL, 0, 0 },
    RightAnkle = { -(hipR + kneeR) * 0.5, 0, 0 }, LeftAnkle = { -(hipL + kneeL) * 0.5, 0, 0 },
    RootPos = { 0, 0, 0 }, Lift = 0.16 * math.abs(cs), Snap = 1,
  }
  if kit == "dague" then
    p.RF = { 1.2, 0.95 + 0.15 * math.max(0, -sn), -0.2 - 0.8 * sn, 20 }
    p.LF = { -1.2, 0.95 + 0.15 * math.max(0, sn), -0.2 + 0.8 * sn, 20 }
    p.RB = { 0.15, -0.1, -0.98 + 0.25 * sn, 0 }
    p.LB = { -0.15, -0.1, -0.98 - 0.25 * sn, 0 }
    p.Waist[1] = -26 * s
  else
    p.RF = { 1.45, 0.75, 0.2 - 0.6 * sn, 25 }
    p.RB = { 0.25, -0.45, 0.85, 0 }
    p.LF = { -1.05, 1.15 + 0.2 * math.max(0, sn), -0.4 + 0.9 * sn, 10 }
  end
  return p
end

function Anim.airPose(vy)
  local up = math.clamp(vy / 40, -1, 1)
  return {
    Root = { 0, -10, 0 }, Waist = { -10, 0, 0 }, Neck = { 8, 10, 0 },
    LeftHip = { 50 + 20 * up, 10, -8 }, RightHip = { 18 - 12 * up, 10, 8 },
    LeftKnee = { -86 - 20 * up, 0, 0 }, RightKnee = { -64 - 20 * up, 0, 0 },
    LeftAnkle = { 20, 0, 0 }, RightAnkle = { 10, 0, 0 },
    RF = { 0.9, 1.9, -0.9, 30 }, LF = { -0.6, 2.0, -1.3, 20 },
    Lift = 0, Snap = 0,
  }
end

-- mannequin touché : réaction selon le COUP (pas la même pour un jab, un crochet, un uppercut, un coup au ventre).
-- Ressort amorti : le mannequin part, revient, dépasse un peu, se stabilise (c'est ce qui rend la frappe « satisfaisante »).
-- kind : "head" (tête projetée en arrière), "side" (torsion, side = sens), "gut" (plié en deux), "lift" (cambré, bras en l'air)
function Anim.staggerPose(t, k, side, kind)
  local a = k * math.exp(-5.5 * t) * math.cos(9.5 * t)
  local s = side or 1
  local p = {
    Root = { 0, 0, 0 },
    LeftShoulder = { 20 + 40 * math.abs(a), 0, -14 - 20 * math.abs(a) }, RightShoulder = { 20 + 40 * math.abs(a), 0, 14 + 20 * math.abs(a) },
    LeftElbow = { 20 + 30 * math.abs(a), 0, 0 }, RightElbow = { 20 + 30 * math.abs(a), 0, 0 },
    LeftHip = { 0, 0, -4 }, RightHip = { 0, 0, 4 }, Lift = 0,
  }
  if kind == "side" then
    p.Waist = { 6 * a, 34 * a * s, -12 * a * s }
    p.Neck = { 10 * a, 30 * a * s, -16 * a * s }
    p.LeftShoulder[3] = p.LeftShoulder[3] - 30 * a * s
    p.RightShoulder[3] = p.RightShoulder[3] - 30 * a * s
  elseif kind == "gut" then
    p.Waist = { -36 * a, 6 * a * s, 0 }
    p.Neck = { 24 * a, 0, 0 }
    p.LeftShoulder = { 60 * math.abs(a), 0, 10 }
    p.RightShoulder = { 60 * math.abs(a), 0, -10 }
    p.LeftHip = { 14 * math.abs(a), 0, -4 }
    p.RightHip = { 14 * math.abs(a), 0, 4 }
    p.LeftKnee = { -26 * math.abs(a), 0, 0 }
    p.RightKnee = { -26 * math.abs(a), 0, 0 }
  elseif kind == "lift" then
    p.Waist = { 30 * a, 0, 8 * a * s }
    p.Neck = { -34 * a, 0, 0 }
    p.LeftShoulder = { 30 + 120 * math.abs(a), 0, -30 }
    p.RightShoulder = { 30 + 120 * math.abs(a), 0, 30 }
  else -- head
    p.Waist = { 18 * a, 8 * a * s, 4 * a * s }
    p.Neck = { -38 * a, 12 * a * s, 0 }
  end
  return p
end

------------------------------------------------------------------ lecteur
local Player = {}
Player.__index = Player

function Anim.newPlayer(rig, kit)
  local self = setmetatable({}, Player)
  self.rig = rig
  self.clip = nil
  self.t = 0
  self.speed = 1
  self.since = 0
  self.freeze = 0
  self.last = Anim.idlePose(0, kit)
  return self
end

function Player:play(name, opts)
  opts = opts or {}
  local clip = Data.clips[name]
  if not clip then error("clip inconnu : " .. tostring(name)) end
  self.clip = clip
  self.name = name
  self.t = opts.start or 0
  self.since = 0
  self.speed = opts.speed or 1
  self.onMarker = opts.onMarker
  self.onDone = opts.onDone
  self.fadeIn = opts.fadeIn or 0.06
  self.fadeOut = opts.fadeOut or 0.18
  self.from = self.last
  self.fired = {}
  for i, m in ipairs(clip.markers) do if m[1] < self.t then self.fired[i] = true end end
  self.stopT = nil
  Anim.resolve(clip)
end

function Player:stop(fadeOut)
  if self.clip then
    self.stopT = 0
    self.fadeOut = fadeOut or self.fadeOut
  end
end
function Player:isPlaying() return self.clip ~= nil end
function Player:hitstop(d) if d > self.freeze then self.freeze = d end end
function Player:progress() return self.t end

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
    self.t = self.t + step * self.speed
    for i, m in ipairs(clip.markers) do
      if not self.fired[i] and self.t >= m[1] then
        self.fired[i] = true
        if self.onMarker then Util.safe(self.onMarker, m[2], m[1]) end
        if self.clip ~= clip then break end
      end
    end
    if self.clip == clip then
      local pose = Anim.sample(clip, math.min(self.t, clip.length))
      local inW = math.clamp(self.since / math.max(self.fadeIn, 1e-4), 0, 1)
      if inW < 1 then pose = Anim.blend(self.from, pose, Util.smooth(inW)) end
      local outW = 1
      if self.stopT ~= nil then
        self.stopT = self.stopT + dt
        outW = 1 - math.clamp(self.stopT / math.max(self.fadeOut, 1e-4), 0, 1)
      elseif not clip.hold then
        outW = math.clamp((clip.length - self.t) / math.max(self.fadeOut, 1e-4), 0, 1)
      end
      if outW < 1 then pose = Anim.blend(loco, pose, Util.smooth(outW)) end
      out = pose
      local finished = (self.stopT ~= nil and outW <= 0) or ((not clip.hold) and self.t >= clip.length)
      if finished then
        self.clip = nil
        local cb = self.onDone
        self.onDone = nil
        if cb then Util.safe(cb) end
      end
    else
      out = self.last
    end
  end
  self.last = out
  return out
end

return Anim
