-- Dummy : mannequin d'entraînement (début de MMO). Plaque de nom et barre de vie qui se régénère.
-- La réaction dépend du coup reçu : tête projetée (jab, direct), torsion (crochet), plié (coup chargé), envol (uppercut).
-- Un ressort amorti (Anim.staggerPose) fait revenir le buste en dépassant un peu : c'est ce qui donne le « poids ».
-- Le recul glisse au sol en soulevant un peu de poussière, puis le mannequin revient à son poste.
local Util = require(script.Parent.Util)
local Rig = require(script.Parent.Rig)
local Anim = require(script.Parent.Anim)
local N = Util.N
local V3 = Vector3.new
local C = Color3.fromRGB

local Dummy = {}
Dummy.__index = Dummy
-- genou à terre (low kick) : 0,1 s pour tomber, tenu jusqu'à 1,3 s, relevé en 0,35 s (un coup « standUp » relève plus tôt)
local KNEEL_T, RISE_T = 1.3, 0.35
local KNEEL = { Root = { 0, 0, 0 }, Waist = { -28, 0, 0 }, Neck = { 18, 0, 0 },
  LeftHip = { 80, 0, -6 }, LeftKnee = { -85, 0, 0 }, LeftAnkle = { 4, 0, 0 },
  RightHip = { -15, 0, 6 }, RightKnee = { -100, 0, 0 }, RightAnkle = { 40, 0, 0 },
  LeftShoulder = { 30, 0, -10 }, RightShoulder = { 30, 0, 10 }, LeftElbow = { 30, 0, 0 }, RightElbow = { 30, 0, 0 }, Lift = 0 }
Dummy.MAX_HP = 2000

local function plate(self, name)
  local bb = N("BillboardGui", { Name = "Plaque", Adornee = self.rig.parts.Head, Size = UDim2.fromOffset(150, 34), StudsOffsetWorldSpace = V3(0, 3.4, 0),
    AlwaysOnTop = false, MaxDistance = 90, LightInfluence = 0 }, self.rig.model)
  N("TextLabel", { Size = UDim2.new(1, 0, 0, 16), BackgroundTransparency = 1, Text = name, Font = Enum.Font.GothamBold, TextSize = 13,
    TextColor3 = C(255, 236, 190), TextStrokeTransparency = 0.4 }, bb)
  local back = N("Frame", { Size = UDim2.new(1, -20, 0, 8), Position = UDim2.fromOffset(10, 20), BackgroundColor3 = C(30, 24, 24), BorderSizePixel = 0 }, bb)
  N("UICorner", { CornerRadius = UDim.new(0, 3) }, back)
  N("UIStroke", { Color = C(10, 8, 8), Thickness = 1 }, back)
  self.lag = N("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = C(255, 230, 170), BorderSizePixel = 0 }, back)
  N("UICorner", { CornerRadius = UDim.new(0, 3) }, self.lag)
  self.fill = N("Frame", { Size = UDim2.fromScale(1, 1), BackgroundColor3 = C(206, 56, 46), BorderSizePixel = 0 }, back)
  N("UICorner", { CornerRadius = UDim.new(0, 3) }, self.fill)
end

function Dummy.new(name, home, yaw)
  local self = setmetatable({}, Dummy)
  self.rig = Rig.build({ name = name, kind = "dummy" })
  self.home = home
  self.pos = home
  self.yaw = yaw or 0
  self.vel = V3(0, 0, 0)
  self.vy, self.h = 0, 0
  self.stag, self.k, self.side, self.kind = 99, 0, 1, "head"
  self.spin, self.spinRate = 0, 0
  self.freeze, self.t, self.hits = 0, 0, 0
  self.hp, self.lagHp, self.regenT = Dummy.MAX_HP, Dummy.MAX_HP, 0
  self.dustT = 0
  self.hl = N("Highlight", { Adornee = self.rig.model, FillColor = C(255, 255, 255), FillTransparency = 1, OutlineColor = C(255, 255, 255), OutlineTransparency = 1, DepthMode = Enum.HighlightDepthMode.Occluded }, self.rig.model)
  plate(self, "Mannequin d'entraînement")
  self:applyVisual(0)
  return self
end

-- dir : direction (plate) du coup. o = { force, launch, kind, side, color, dmg }
function Dummy:hit(dir, o)
  local flatDir = V3(dir.X, 0, dir.Z)
  if flatDir.Magnitude < 0.01 then flatDir = V3(0, 0, -1) end
  self.vel = flatDir.Unit * (o.force or 8)
  if (o.launch or 0) > 0 then
    self.vy = o.launch
    self.spinRate = o.spin or 0
  end
  self.stag = 0
  if o.kneel then
    -- fauché : même s'il retombait encore de l'uppercut, il est ramené au sol, sur un genou
    self.kneel = 0
    self.h, self.vy, self.spinRate, self.spin = 0, 0, 0, 0
  end
  if o.standUp and self.kneel then self.kneel = math.max(self.kneel, KNEEL_T) end
  if o.floor then
    -- plaqué au sol : chute immédiate sur le dos, rebond, reste à terre, se relève
    self.down = 0
    self.h, self.vy, self.spinRate = 0, 0, 0
    self.vel = flatDir.Unit * 3
    self.pos = self.pos + flatDir.Unit * 1.6
  end
  self.kind = o.kind or "head"
  self.side = o.side or (Util.chance(0.5) and 1 or -1)
  self.k = math.clamp(0.55 + (o.force or 8) / 40, 0.55, 1.2)
  self.hits = self.hits + 1
  self.hp = self.hp - (o.dmg or 0)
  if self.hp <= 0 then self.hp = Dummy.MAX_HP self.lagHp = Dummy.MAX_HP end
  self.regenT = 2.5
  -- flash blanc très bref (une image), puis teinte d'or qui s'efface
  self.hl.FillColor = C(255, 255, 255)
  self.hl.OutlineColor = o.color or C(255, 220, 140)
  self.hl.FillTransparency = 0.05
  self.hl.OutlineTransparency = 0
  Util.tween(self.hl, 0.22, { FillTransparency = 1, OutlineTransparency = 1 })
  self.fill.Size = UDim2.fromScale(math.clamp(self.hp / Dummy.MAX_HP, 0, 1), 1)
end

-- attire le mannequin vers un point (Fracas) : glissade rapide
function Dummy:pull(to, dur)
  local from = self.pos
  local target = V3(to.X, 0, to.Z)
  self.pulling = true
  Util.over(dur, function(a)
    self.pos = from:Lerp(target, Util.outCubic(a))
  end, function() self.pulling = false end)
end

function Dummy:kneelW()
  local t = self.kneel
  if not t then return 0 end
  if t < 0.1 then return Util.outQuad(t / 0.1) end
  if t < KNEEL_T then return 1 end
  return 1 - Util.smooth((t - KNEEL_T) / RISE_T)
end
function Dummy:chest() return self.pos + V3(0, (self.down and 0.8 or 4.1 - 1.2 * self:kneelW()) + self.h, 0) end
function Dummy:head() return self.pos + V3(0, 5.6 - 1.3 * self:kneelW() + self.h, 0) end
function Dummy:isAirborne() return self.h > 0.05 or self.vy > 0 end

-- au sol : 0-0,1 s chute (couché sur le dos), rebond jusqu'à 0,28 s, à terre jusqu'à 1,5 s, relevé en 0,5 s
local DOWN_T, UP_T = 1.5, 0.5
local function downCurve(t)
  if t < 0.1 then local u = Util.outQuad(t / 0.1) return 90 * u, -2.35 * u end
  if t < 0.28 then local u = math.sin(math.pi * (t - 0.1) / 0.18) return 90 - 12 * u, -2.35 + 0.5 * u end
  if t < DOWN_T then return 90, -2.35 end
  local u = Util.smooth((t - DOWN_T) / UP_T)
  return 90 * (1 - u), -2.35 * (1 - u)
end

function Dummy:applyVisual(dt)
  local pose
  local air = self:isAirborne()
  if self.down then
    local rx, lift = downCurve(self.down)
    local u = math.clamp((self.down - DOWN_T) / UP_T, 0, 1)
    pose = { Root = { rx, 0, 0 }, Waist = { 0, 0, 0 }, Neck = { -20 * (1 - u), 0, 0 },
      LeftShoulder = { 30 + 90 * (1 - u), 0, -40 * (1 - u) }, RightShoulder = { 30 + 90 * (1 - u), 0, 40 * (1 - u) },
      -- genoux relevés : les jambes ne s'étalent pas sous les pieds du Cogneur
      LeftHip = { 70 * (1 - u), 0, -10 * (1 - u) }, RightHip = { 60 * (1 - u), 0, 10 * (1 - u) },
      LeftKnee = { -110 * (1 - u), 0, 0 }, RightKnee = { -95 * (1 - u), 0, 0 }, Lift = 0 }
    self.rig.snap = u >= 1
    self.rig.lift = lift
    self.rig:setGround(self.pos, self.yaw)
    self.rig:applyPose(pose)
    return
  end
  if self.stag < 1.2 or air then
    pose = Anim.staggerPose(self.stag, self.k, self.side, air and "lift" or self.kind)
  else
    local b = math.sin(self.t * 1.6)
    pose = { Waist = { b * 1.0, 0, 0 }, LeftShoulder = { 20, 0, -14 }, RightShoulder = { 20, 0, 14 }, LeftElbow = { 20, 0, 0 }, RightElbow = { 20, 0, 0 }, Lift = 0 }
  end
  local kw = self:kneelW()
  if kw > 0 and not air then pose = Anim.blend(pose, Anim.with(KNEEL, { Waist = { -28 + (pose.Waist and pose.Waist[1] or 0) * 0.5, 0, 0 } }), kw) end
  if air and self.spinRate ~= 0 then
    self.spin = self.spin + self.spinRate * dt
    pose = Anim.with(pose, { Root = { self.spin, 0, 0 } })
    self.rig.snap = false
  else
    self.rig.snap = true
    self.spin = 0
  end
  self.rig.lift = self.h
  self.rig:setGround(self.pos, self.yaw)
  self.rig:applyPose(pose)
end

function Dummy:update(dt, t, heroPos, Fx)
  self.t = t
  -- barre de vie : la partie claire rattrape lentement la rouge, puis régénération après 2,5 s sans coup
  self.lagHp = self.lagHp + (self.hp - self.lagHp) * math.min(1, dt * 3)
  self.lag.Size = UDim2.fromScale(math.clamp(self.lagHp / Dummy.MAX_HP, 0, 1), 1)
  if self.regenT > 0 then self.regenT = self.regenT - dt
  elseif self.hp < Dummy.MAX_HP then
    self.hp = math.min(Dummy.MAX_HP, self.hp + Dummy.MAX_HP * 0.35 * dt)
    self.fill.Size = UDim2.fromScale(self.hp / Dummy.MAX_HP, 1)
  end
  if self.freeze > 0 then
    self.freeze = self.freeze - dt
    return
  end
  self.stag = self.stag + dt
  if self.down then
    self.down = self.down + dt
    if self.down >= DOWN_T + UP_T then self.down = nil self.stag = 1.2 end
  end
  if self.kneel then
    self.kneel = self.kneel + dt
    if self.kneel >= KNEEL_T + RISE_T then self.kneel = nil end
  end
  local air = self:isAirborne()
  if air then
    self.vy = self.vy - 95 * dt
    self.h = self.h + self.vy * dt
    if self.h <= 0 then
      self.h, self.vy, self.spinRate = 0, 0, 0
      self.vel = self.vel * 0.3
      self.stag = 0.15
      self.kind = "gut"
      if Fx then Fx.dust(self.pos, 8, 3, V3(0, 0, 0), 0.8) end
    end
  end
  if not self.pulling then self.pos = self.pos + self.vel * dt end
  -- glissade au sol : petites bouffées de poussière sous les pieds tant que ça glisse vite
  local sp = self.vel.Magnitude
  if Fx and not air and sp > 6 then
    self.dustT = self.dustT - dt
    if self.dustT <= 0 then
      self.dustT = 0.06
      Fx.dust(self.pos, 2, 1.4, -self.vel.Unit, 0.5)
    end
  end
  local r = self.pos.Magnitude
  if r > 70 then self.pos = self.pos.Unit * 70 end
  self.vel = self.vel * math.max(0, 1 - (air and 0.4 or 7) * dt)
  if (not air) and self.stag > 1.2 and self.vel.Magnitude < 1 and not self.pulling then
    local to = self.home - self.pos
    if to.Magnitude > 0.4 then self.pos = self.pos + to.Unit * math.min(to.Magnitude, 8 * dt) end
  end
  if heroPos and not air and not self.down then
    local d = heroPos - self.pos
    local want = math.atan2(-d.X, -d.Z)
    local diff = ((want - self.yaw + math.pi) % (math.pi * 2)) - math.pi
    self.yaw = self.yaw + diff * math.min(1, dt * 4)
  end
  self:applyVisual(dt)
end

return Dummy
