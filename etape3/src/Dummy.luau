-- Dummy : mannequin d'entraînement. Reçoit les coups : recul, envol, tournoiement, flash, retour à son poste.
local Util = require(script.Parent.Util)
local Rig = require(script.Parent.Rig)
local Anim = require(script.Parent.Anim)
local N = Util.N
local V3 = Vector3.new

local Dummy = {}
Dummy.__index = Dummy

function Dummy.new(name, home, yaw)
  local self = setmetatable({}, Dummy)
  self.rig = Rig.build({ name = name, kind = "dummy" })
  self.home = home
  self.pos = home
  self.yaw = yaw or 0
  self.vel = V3(0, 0, 0)
  self.vy = 0
  self.h = 0
  self.stag = 99
  self.k = 0
  self.side = 1
  self.spin = 0
  self.spinRate = 0
  self.freeze = 0
  self.t = 0
  self.hits = 0
  self.hl = N("Highlight", { Adornee = self.rig.model, FillColor = Color3.fromRGB(255, 255, 255), FillTransparency = 1, OutlineColor = Color3.fromRGB(255, 255, 255), OutlineTransparency = 1, DepthMode = Enum.HighlightDepthMode.Occluded }, self.rig.model)
  self:applyVisual(0)
  return self
end

-- dir : direction (plate) du coup ; force : vitesse horizontale ; launch : vitesse verticale
function Dummy:hit(dir, force, launch, color, float)
  self.float = float or 0
  self.vel = V3(dir.X, 0, dir.Z).Unit * force
  if launch > 0 then
    self.vy = launch
    self.spinRate = (force + launch) * 9
  end
  self.stag = 0
  self.k = math.clamp(0.5 + force / 60, 0.5, 1)
  self.side = Util.chance(0.5) and 1 or -1
  self.hits = self.hits + 1
  self.hl.FillTransparency = 0.25
  self.hl.OutlineTransparency = 0
  self.hl.OutlineColor = color
  self.hl.FillColor = color:Lerp(Color3.new(1, 1, 1), 0.6)
  Util.tween(self.hl, 0.35, { FillTransparency = 1, OutlineTransparency = 1 })
end

function Dummy:chest() return self.pos + V3(0, 3.8 + self.h, 0) end
function Dummy:isAirborne() return self.h > 0.05 or self.vy > 0 end

function Dummy:applyVisual(dt)
  local pose
  local air = self:isAirborne()
  if self.stag < 0.7 or air then
    pose = Anim.staggerPose(self.stag, self.k, self.side)
  else
    local b = math.sin(self.t * 1.6)
    pose = { Waist = { b * 1.0, 0, 0 }, LeftShoulder = { 0, 0, -4 }, RightShoulder = { 0, 0, 4 }, Lift = 0 }
  end
  if air and self.spinRate > 0 then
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

function Dummy:update(dt, t, heroPos)
  self.t = t
  if self.freeze > 0 then
    self.freeze = self.freeze - dt
    return
  end
  self.stag = self.stag + dt
  local air = self:isAirborne()
  if self.float and self.float > 0 then
    self.float = self.float - dt
    self.vy = self.vy * math.max(0, 1 - 8 * dt)
    self.h = self.h + self.vy * dt
    if self.h < 0 then self.h = 0 self.vy = 0 end
  elseif air then
    self.vy = self.vy - 95 * dt
    self.h = self.h + self.vy * dt
    if self.h <= 0 then
      self.h = 0
      self.vy = 0
      self.spinRate = 0
      self.vel = self.vel * 0.3
      self.stag = 0.2
    end
  end
  self.pos = self.pos + self.vel * dt
  local r = self.pos.Magnitude
  if r > 88 then self.pos = self.pos.Unit * 88 end
  self.vel = self.vel * math.max(0, 1 - (air and 0.4 or 5) * dt)
  if (not air) and self.stag > 1.3 and self.vel.Magnitude < 1 then
    local to = self.home - self.pos
    if to.Magnitude > 0.4 then
      self.pos = self.pos + to.Unit * math.min(to.Magnitude, 9 * dt)
    end
  end
  if heroPos and not air then
    local d = heroPos - self.pos
    local want = math.atan2(-d.X, -d.Z)
    local diff = ((want - self.yaw + math.pi) % (math.pi * 2)) - math.pi
    self.yaw = self.yaw + diff * math.min(1, dt * 5)
  end
  self:applyVisual(dt)
end

return Dummy
